import { useState, type FormEvent } from "react";
import { api } from "../../api";
import { useApi } from "../../hooks";
import type { AdminQuestion, QuestionKind } from "../../types";
import {
  AdminButton,
  AdminConfirmDialog,
  AdminIconPlus,
  AdminInput,
  AdminModal,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminSelect,
  AdminSkeleton,
  AdminTextArea,
  AdminToast,
  EmptyState,
  QuietTag,
} from "../components/AdminPrimitives";

const KIND_META: Record<QuestionKind, { label: string; tone: "gold" | "success" | "neutral" }> = {
  DIAGNOSTIC: { label: "Diagnostik", tone: "gold" },
  WARMUP: { label: "Warmup", tone: "neutral" },
  LATSOL: { label: "Latsol", tone: "success" },
  SIMILAR: { label: "Review", tone: "neutral" },
};

const LETTERS = ["A", "B", "C", "D"];

type QuestionForm = {
  kind: QuestionKind;
  chapterId: string;
  submateri: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
  misconception: string;
};

const EMPTY_FORM: QuestionForm = {
  kind: "LATSOL",
  chapterId: "",
  submateri: "",
  prompt: "",
  options: ["", "", "", ""],
  answer: 0,
  explanation: "",
  misconception: "",
};

export function AdminQuestionsScreen() {
  const [kindFilter, setKindFilter] = useState("");
  const [chapterFilter, setChapterFilter] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);
  const notify = (msg: string, tone: "success" | "error" = "success") => setToast({ msg, tone });

  const curriculum = useApi(() => api.adminGetCurriculum(), []);
  const questionsApi = useApi(
    () =>
      api.adminListQuestions({
        kind: kindFilter || undefined,
        chapterId: chapterFilter || undefined,
        q: search || undefined,
      }),
    [kindFilter, chapterFilter, search],
  );

  const allChapters = (curriculum.data?.subtests ?? []).flatMap((s) =>
    s.chapters.map((c) => ({ id: c.id, label: `${s.short} · ${c.title}` })),
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [delItem, setDelItem] = useState<AdminQuestion | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, chapterId: allChapters[0]?.id ?? "" });
    setModalOpen(true);
  };

  const openEdit = (q: AdminQuestion) => {
    setEditing(q);
    setForm({
      kind: q.kind,
      chapterId: q.chapterId ?? "",
      submateri: q.submateri,
      prompt: q.prompt,
      options: [q.options[0] ?? "", q.options[1] ?? "", q.options[2] ?? "", q.options[3] ?? ""],
      answer: q.answer,
      explanation: q.explanation,
      misconception: q.misconception,
    });
    setModalOpen(true);
  };

  const saveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        kind: form.kind,
        chapterId: form.kind === "DIAGNOSTIC" ? null : form.chapterId || null,
        submateri: form.submateri,
        prompt: form.prompt,
        options: form.options,
        answer: form.answer,
        explanation: form.explanation,
        misconception: form.misconception,
      };
      if (editing) {
        await api.adminUpdateQuestion(editing.id, payload);
        notify("Soal diperbarui");
      } else {
        await api.adminCreateQuestion(payload);
        notify("Soal baru ditambahkan");
      }
      setModalOpen(false);
      questionsApi.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan soal", "error");
    } finally {
      setSaving(false);
    }
  };

  const questions = questionsApi.data?.questions ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Bank soal"
        description="Kelola soal diagnostik, warmup, latsol, dan review"
        actions={
          <AdminButton onClick={openCreate}>
            <AdminIconPlus /> Tambah soal
          </AdminButton>
        }
      />

      <AdminToast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />

      {/* Compact single-row filter bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari pertanyaan atau submateri"
          className="w-full sm:w-72"
        />
        <AdminSelect
          aria-label="Filter jenis soal"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value)}
          className="w-40"
        >
          <option value="">Semua jenis</option>
          <option value="DIAGNOSTIC">Diagnostik</option>
          <option value="WARMUP">Warmup</option>
          <option value="LATSOL">Latsol</option>
          <option value="SIMILAR">Review</option>
        </AdminSelect>
        <AdminSelect
          aria-label="Filter bab"
          value={chapterFilter}
          onChange={(e) => setChapterFilter(e.target.value)}
          className="w-56"
        >
          <option value="">Semua bab</option>
          {allChapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </AdminSelect>
        {questionsApi.data && (
          <span className="ml-auto text-xs text-[#7b8394] tabular-nums">
            {questions.length} soal
          </span>
        )}
      </div>

      {questionsApi.loading && !questionsApi.data ? (
        <AdminSkeleton rows={6} />
      ) : questions.length === 0 ? (
        <EmptyState
          title="Tidak ada soal yang cocok"
          description="Coba ubah filter atau tambahkan soal baru"
          action={<AdminButton onClick={openCreate}>Tambah soal</AdminButton>}
        />
      ) : (
        <AdminPanel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                  <th className="px-5 py-2.5">Pertanyaan</th>
                  <th className="px-3 py-2.5">Jenis</th>
                  <th className="px-3 py-2.5">Submateri / Bab</th>
                  <th className="px-3 py-2.5">Kunci</th>
                  <th className="px-5 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece3]">
                {questions.map((q) => {
                  const meta = KIND_META[q.kind];
                  return (
                    <tr key={q.id} className="hover:bg-[#faf8f4]">
                      <td className="max-w-md px-5 py-3">
                        <p className="line-clamp-2 text-sm text-[#1f2636]">{q.prompt}</p>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <QuietTag tone={meta.tone}>{meta.label}</QuietTag>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <p className="font-medium text-[#1f2636]">{q.submateri}</p>
                        <p className="text-[#7b8394]">{q.chapterTitle ?? "Umum (Diagnostik)"}</p>
                      </td>
                      <td className="px-3 py-3 text-xs font-semibold text-[#17565f]">
                        {LETTERS[q.answer] ?? "-"}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <AdminButton variant="secondary" size="sm" onClick={() => openEdit(q)}>
                            Edit
                          </AdminButton>
                          <AdminButton
                            variant="ghost"
                            size="sm"
                            className="text-[#b43c35] hover:bg-[#fdf2f1] hover:text-[#b43c35]"
                            onClick={() => setDelItem(q)}
                          >
                            Hapus
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      )}

      {/* Question Editor Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit soal" : "Tambah soal"}
        wide
      >
        <form onSubmit={saveQuestion} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelect
              label="Jenis soal"
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as QuestionKind }))}
            >
              <option value="DIAGNOSTIC">Diagnostik</option>
              <option value="WARMUP">Warmup (Belajar)</option>
              <option value="LATSOL">Latsol</option>
              <option value="SIMILAR">Review (Similar)</option>
            </AdminSelect>

            {form.kind !== "DIAGNOSTIC" ? (
              <AdminSelect
                label="Bab"
                value={form.chapterId}
                onChange={(e) => setForm((f) => ({ ...f, chapterId: e.target.value }))}
                required
              >
                <option value="">Pilih bab</option>
                {allChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </AdminSelect>
            ) : (
              <div className="flex items-end pb-2 text-xs text-[#7b8394]">
                Soal diagnostik tidak terikat pada satu bab tertentu.
              </div>
            )}
          </div>

          <AdminInput
            label="Submateri"
            value={form.submateri}
            onChange={(e) => setForm((f) => ({ ...f, submateri: e.target.value }))}
            placeholder="Silogisme"
            required
          />

          <AdminTextArea
            label="Pertanyaan"
            value={form.prompt}
            onChange={(e) => setForm((f) => ({ ...f, prompt: e.target.value }))}
            required
          />

          <div className="space-y-2 rounded-lg border border-[#ece7dc] bg-[#faf8f4] p-3.5">
            <p className="text-xs font-semibold text-[#3b4255]">
              Pilihan jawaban (tandai satu jawaban benar)
            </p>
            {LETTERS.map((letter, idx) => (
              <div key={letter} className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="correct-answer"
                  checked={form.answer === idx}
                  onChange={() => setForm((f) => ({ ...f, answer: idx }))}
                  aria-label={`Opsi ${letter} benar`}
                  className="size-4 shrink-0 accent-[#0e142d]"
                />
                <span className="w-4 text-xs font-semibold text-[#5f6778]">{letter}</span>
                <input
                  type="text"
                  required
                  value={form.options[idx]}
                  onChange={(e) => {
                    const next = [...form.options] as [string, string, string, string];
                    next[idx] = e.target.value;
                    setForm((f) => ({ ...f, options: next }));
                  }}
                  placeholder={`Pilihan ${letter}`}
                  className="h-9 flex-1 rounded-lg border border-[#ddd6c7] bg-white px-3 text-sm text-[#1f2636] outline-none focus:border-[#0e142d]"
                />
              </div>
            ))}
          </div>

          <AdminTextArea
            label="Pembahasan"
            value={form.explanation}
            onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
            required
          />

          <AdminInput
            label="Miskonsepsi umum (opsional)"
            value={form.misconception}
            onChange={(e) => setForm((f) => ({ ...f, misconception: e.target.value }))}
            placeholder="Terbalik antara syarat perlu dan syarat cukup"
          />

          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : editing ? "Perbarui soal" : "Simpan soal"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={delItem !== null}
        onClose={() => setDelItem(null)}
        title="Hapus soal"
        description={
          <>
            Soal pada submateri <strong>{delItem?.submateri}</strong> akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus soal"
        onConfirm={async () => {
          if (!delItem) return;
          try {
            await api.adminDeleteQuestion(delItem.id);
            notify("Soal dihapus");
            questionsApi.reload();
          } catch (err) {
            notify(err instanceof Error ? err.message : "Gagal menghapus soal", "error");
          }
        }}
      />
    </div>
  );
}
