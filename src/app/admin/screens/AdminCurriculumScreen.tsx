import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api";
import { useApi } from "../../hooks";
import type { AdminChapter, AdminMaterialCard, AdminSubtest } from "../../types";
import {
  AdminButton,
  AdminConfirmDialog,
  AdminIconPlus,
  AdminInput,
  AdminModal,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminSkeleton,
  AdminTextArea,
  AdminToast,
  EmptyState,
  StatusDot,
} from "../components/AdminPrimitives";

export function AdminCurriculumScreen() {
  const curriculum = useApi(() => api.adminGetCurriculum(), []);
  const [selectedSubtestId, setSelectedSubtestId] = useState<string>("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);
  const notify = (msg: string, tone: "success" | "error" = "success") => setToast({ msg, tone });

  const subtests = curriculum.data?.subtests ?? [];

  useEffect(() => {
    if (!selectedSubtestId && subtests.length > 0) {
      setSelectedSubtestId(subtests[0]!.id);
    } else if (selectedSubtestId && !subtests.some((s) => s.id === selectedSubtestId)) {
      setSelectedSubtestId(subtests[0]?.id ?? "");
    }
  }, [subtests, selectedSubtestId]);

  const activeSubtest = subtests.find((s) => s.id === selectedSubtestId) ?? null;

  // Subtest modal
  const [subModal, setSubModal] = useState<{ mode: "create" | "edit"; item?: AdminSubtest } | null>(
    null,
  );
  const [subName, setSubName] = useState("");
  const [subShort, setSubShort] = useState("");
  const [subImpl, setSubImpl] = useState(true);
  const [saving, setSaving] = useState(false);

  // Chapter modal
  const [chModal, setChModal] = useState<{ mode: "create" | "edit"; item?: AdminChapter } | null>(
    null,
  );
  const [chSubtestId, setChSubtestId] = useState("");
  const [chTitle, setChTitle] = useState("");
  const [chSubmateri, setChSubmateri] = useState("");

  // Materials modal
  const [matChapter, setMatChapter] = useState<AdminChapter | null>(null);
  const [materials, setMaterials] = useState<AdminMaterialCard[]>([]);
  const [matLoading, setMatLoading] = useState(false);
  const [editingMat, setEditingMat] = useState<AdminMaterialCard | null>(null);
  const [matForm, setMatForm] = useState({ submateri: "", rule: "", example: "", trap: "" });

  // Delete confirmations
  const [delSubtest, setDelSubtest] = useState<AdminSubtest | null>(null);
  const [delChapter, setDelChapter] = useState<AdminChapter | null>(null);

  const openCreateSubtest = () => {
    setSubName("");
    setSubShort("");
    setSubImpl(true);
    setSubModal({ mode: "create" });
  };

  const openEditSubtest = (s: AdminSubtest) => {
    setSubName(s.name);
    setSubShort(s.short);
    setSubImpl(s.implemented);
    setSubModal({ mode: "edit", item: s });
  };

  const saveSubtest = async (e: FormEvent) => {
    e.preventDefault();
    if (!subModal) return;
    setSaving(true);
    try {
      if (subModal.mode === "create") {
        await api.adminCreateSubtest({ name: subName, short: subShort, implemented: subImpl });
        notify(`Subtes "${subName}" ditambahkan`);
      } else if (subModal.item) {
        await api.adminUpdateSubtest(subModal.item.id, {
          name: subName,
          short: subShort,
          implemented: subImpl,
        });
        notify(`Subtes "${subName}" diperbarui`);
      }
      setSubModal(null);
      curriculum.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan subtes", "error");
    } finally {
      setSaving(false);
    }
  };

  const openCreateChapter = (subtestId: string) => {
    setChSubtestId(subtestId);
    setChTitle("");
    setChSubmateri("");
    setChModal({ mode: "create" });
  };

  const openEditChapter = (ch: AdminChapter) => {
    setChSubtestId(ch.subtestId);
    setChTitle(ch.title);
    setChSubmateri(ch.submateri.join(", "));
    setChModal({ mode: "edit", item: ch });
  };

  const saveChapter = async (e: FormEvent) => {
    e.preventDefault();
    if (!chModal) return;
    const submateri = chSubmateri
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (submateri.length === 0) {
      notify("Masukkan minimal 1 submateri (pisahkan dengan koma)", "error");
      return;
    }
    setSaving(true);
    try {
      if (chModal.mode === "create") {
        await api.adminCreateChapter({ subtestId: chSubtestId, title: chTitle, submateri });
        notify(`Bab "${chTitle}" ditambahkan`);
      } else if (chModal.item) {
        await api.adminUpdateChapter(chModal.item.id, {
          subtestId: chSubtestId,
          title: chTitle,
          submateri,
        });
        notify(`Bab "${chTitle}" diperbarui`);
      }
      setChModal(null);
      curriculum.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan bab", "error");
    } finally {
      setSaving(false);
    }
  };

  const openMaterials = async (ch: AdminChapter) => {
    setMatChapter(ch);
    setEditingMat(null);
    setMatForm({ submateri: ch.submateri[0] ?? "", rule: "", example: "", trap: "" });
    setMatLoading(true);
    try {
      const res = await api.adminListMaterials(ch.id);
      setMaterials(res.materials);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal memuat kartu materi", "error");
    } finally {
      setMatLoading(false);
    }
  };

  const saveMaterial = async (e: FormEvent) => {
    e.preventDefault();
    if (!matChapter) return;
    setSaving(true);
    try {
      if (editingMat) {
        await api.adminUpdateMaterial(editingMat.id, matForm);
        notify("Kartu materi diperbarui");
      } else {
        await api.adminCreateMaterial(matChapter.id, matForm);
        notify("Kartu materi ditambahkan");
      }
      const res = await api.adminListMaterials(matChapter.id);
      setMaterials(res.materials);
      setEditingMat(null);
      setMatForm({ submateri: matChapter.submateri[0] ?? "", rule: "", example: "", trap: "" });
      curriculum.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan kartu materi", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteMaterial = async (id: string) => {
    if (!matChapter) return;
    try {
      await api.adminDeleteMaterial(id);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      notify("Kartu materi dihapus");
      curriculum.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus kartu materi", "error");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Kurikulum & Materi"
        description="Pilih subtes di kiri untuk mengelola bab dan kartu materi tahap Belajar"
        actions={
          <AdminButton onClick={openCreateSubtest}>
            <AdminIconPlus /> Tambah subtes
          </AdminButton>
        }
      />

      <AdminToast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />

      {curriculum.loading && !curriculum.data ? (
        <AdminSkeleton rows={6} />
      ) : subtests.length === 0 ? (
        <EmptyState
          title="Belum ada subtes"
          description="Tambahkan subtes pertama untuk mulai menyusun kurikulum"
          action={<AdminButton onClick={openCreateSubtest}>Tambah subtes</AdminButton>}
        />
      ) : (
        /* Master-Detail Workspace: Subtest list on left, selected subtest's chapters on right */
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left Master List */}
          <AdminPanel className="overflow-hidden lg:col-span-4">
            <div className="border-b border-[#ece7dc] px-4 py-3">
              <p className="text-xs font-semibold text-[#5f6778]">
                Daftar subtes ({subtests.length})
              </p>
            </div>
            <ul className="divide-y divide-[#f0ece3]">
              {subtests.map((s) => {
                const active = s.id === activeSubtest?.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedSubtestId(s.id)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        active ? "bg-[#f6f1e6]" : "hover:bg-[#faf8f4]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              active ? "text-[#85621e]" : "text-[#5f6778]"
                            }`}
                          >
                            {s.short}
                          </span>
                          <span className="truncate text-sm font-medium text-[#1f2636]">
                            {s.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#7b8394] tabular-nums">
                          {s.chapters.length} bab · {s.implemented ? "Aktif" : "Segera hadir"}
                        </p>
                      </div>
                      <span
                        className={`size-2 shrink-0 rounded-full ${
                          s.implemented ? "bg-[#238a7a]" : "bg-[#cbd0da]"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </AdminPanel>

          {/* Right Detail Panel */}
          <AdminPanel className="overflow-hidden lg:col-span-8">
            {activeSubtest && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece7dc] px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-semibold text-[#1f2636]">
                        {activeSubtest.name}
                      </h2>
                      <StatusDot
                        tone={activeSubtest.implemented ? "success" : "neutral"}
                        label={activeSubtest.implemented ? "Aktif" : "Segera hadir"}
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-[#7b8394]">
                      Kode {activeSubtest.short} · {activeSubtest.chapters.length} bab terdaftar
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditSubtest(activeSubtest)}
                    >
                      Edit subtes
                    </AdminButton>
                    <AdminButton
                      variant="danger"
                      size="sm"
                      onClick={() => setDelSubtest(activeSubtest)}
                    >
                      Hapus
                    </AdminButton>
                    <AdminButton size="sm" onClick={() => openCreateChapter(activeSubtest.id)}>
                      <AdminIconPlus className="size-3.5" /> Tambah bab
                    </AdminButton>
                  </div>
                </div>

                {activeSubtest.chapters.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title="Belum ada bab di subtes ini"
                      description="Tambahkan bab agar siswa bisa mulai belajar pada subtes ini"
                      action={
                        <AdminButton size="sm" onClick={() => openCreateChapter(activeSubtest.id)}>
                          Tambah bab pertama
                        </AdminButton>
                      }
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                          <th className="px-5 py-2.5">Bab & submateri</th>
                          <th className="px-3 py-2.5 text-right">Materi</th>
                          <th className="px-3 py-2.5 text-right">Soal</th>
                          <th className="px-5 py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0ece3]">
                        {activeSubtest.chapters.map((ch) => {
                          const totalQ =
                            ch.questionCounts.WARMUP +
                            ch.questionCounts.LATSOL +
                            ch.questionCounts.SIMILAR;
                          return (
                            <tr key={ch.id} className="hover:bg-[#faf8f4]">
                              <td className="px-5 py-3.5">
                                <p className="font-medium text-[#1f2636]">{ch.title}</p>
                                <p className="mt-0.5 text-xs text-[#7b8394]">
                                  {ch.submateri.join(" · ")}
                                </p>
                              </td>
                              <td className="px-3 py-3.5 text-right text-xs text-[#4a5366] tabular-nums">
                                {ch.materialCount}
                              </td>
                              <td className="px-3 py-3.5 text-right text-xs text-[#4a5366] tabular-nums">
                                {totalQ}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <AdminButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => void openMaterials(ch)}
                                  >
                                    Materi
                                  </AdminButton>
                                  <AdminButton
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openEditChapter(ch)}
                                  >
                                    Edit
                                  </AdminButton>
                                  <AdminButton
                                    variant="ghost"
                                    size="sm"
                                    className="text-[#b43c35] hover:bg-[#fdf2f1] hover:text-[#b43c35]"
                                    onClick={() => setDelChapter(ch)}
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
                )}
              </>
            )}
          </AdminPanel>
        </div>
      )}

      {/* Subtest Modal */}
      <AdminModal
        open={subModal !== null}
        onClose={() => setSubModal(null)}
        title={subModal?.mode === "edit" ? "Edit subtes" : "Tambah subtes"}
      >
        <form onSubmit={saveSubtest} className="space-y-4">
          <AdminInput
            label="Nama subtes"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            placeholder="Penalaran Umum"
            required
          />
          <AdminInput
            label="Singkatan"
            value={subShort}
            onChange={(e) => setSubShort(e.target.value)}
            placeholder="PU"
            required
          />
          <label className="flex items-center gap-2 text-sm text-[#3b4255]">
            <input
              type="checkbox"
              checked={subImpl}
              onChange={(e) => setSubImpl(e.target.checked)}
              className="size-4 accent-[#0e142d]"
            />
            Subtes aktif (bisa diakses siswa)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setSubModal(null)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Chapter Modal */}
      <AdminModal
        open={chModal !== null}
        onClose={() => setChModal(null)}
        title={chModal?.mode === "edit" ? "Edit bab" : "Tambah bab"}
      >
        <form onSubmit={saveChapter} className="space-y-4">
          <AdminSelect
            label="Subtes"
            value={chSubtestId}
            onChange={(e) => setChSubtestId(e.target.value)}
            required
          >
            {subtests.map((s) => (
              <option key={s.id} value={s.id}>
                {s.short} — {s.name}
              </option>
            ))}
          </AdminSelect>
          <AdminInput
            label="Judul bab"
            value={chTitle}
            onChange={(e) => setChTitle(e.target.value)}
            placeholder="Logika Deduktif & Silogisme"
            required
          />
          <AdminInput
            label="Daftar submateri"
            hint="Pisahkan dengan koma"
            value={chSubmateri}
            onChange={(e) => setChSubmateri(e.target.value)}
            placeholder="Silogisme, Ekuivalensi, Penarikan Kesimpulan"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setChModal(null)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Materials Modal */}
      <AdminModal
        open={matChapter !== null}
        onClose={() => setMatChapter(null)}
        title={matChapter ? `Kartu materi · ${matChapter.title}` : "Kartu materi"}
        subtitle="Ditampilkan pada tahap Belajar sebelum siswa masuk ke Latsol"
        wide
      >
        <div className="space-y-5">
          {matLoading ? (
            <AdminSkeleton rows={3} />
          ) : materials.length === 0 ? (
            <p className="text-xs text-[#7b8394]">Belum ada kartu materi untuk bab ini.</p>
          ) : (
            <div className="divide-y divide-[#ece7dc] rounded-lg border border-[#ece7dc]">
              {materials.map((m) => (
                <div key={m.id} className="p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1f2636]">{m.submateri}</span>
                    <div className="flex gap-1.5">
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingMat(m);
                          setMatForm({
                            submateri: m.submateri,
                            rule: m.rule,
                            example: m.example,
                            trap: m.trap,
                          });
                        }}
                      >
                        Edit
                      </AdminButton>
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        className="text-[#b43c35] hover:bg-[#fdf2f1] hover:text-[#b43c35]"
                        onClick={() => void deleteMaterial(m.id)}
                      >
                        Hapus
                      </AdminButton>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[#3b4255]">
                    <span className="font-medium text-[#5f6778]">Aturan:</span> {m.rule}
                  </p>
                  <p className="mt-1 text-[#5f6778]">
                    <span className="font-medium">Contoh:</span> {m.example}
                  </p>
                  <p className="mt-1 text-[#9c3a33]">
                    <span className="font-medium">Jebakan:</span> {m.trap}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={saveMaterial}
            className="space-y-3 rounded-lg border border-[#ece7dc] bg-[#faf8f4] p-4"
          >
            <p className="text-xs font-semibold text-[#1f2636]">
              {editingMat ? "Edit kartu materi" : "Tambah kartu materi"}
            </p>
            <AdminInput
              label="Submateri"
              value={matForm.submateri}
              onChange={(e) => setMatForm((f) => ({ ...f, submateri: e.target.value }))}
              required
            />
            <AdminTextArea
              label="Aturan utama"
              value={matForm.rule}
              onChange={(e) => setMatForm((f) => ({ ...f, rule: e.target.value }))}
              required
            />
            <AdminTextArea
              label="Contoh singkat"
              value={matForm.example}
              onChange={(e) => setMatForm((f) => ({ ...f, example: e.target.value }))}
              required
            />
            <AdminTextArea
              label="Jebakan umum"
              value={matForm.trap}
              onChange={(e) => setMatForm((f) => ({ ...f, trap: e.target.value }))}
              required
            />
            <div className="flex justify-end gap-2 pt-1">
              {editingMat && (
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingMat(null);
                    setMatForm({
                      submateri: matChapter?.submateri[0] ?? "",
                      rule: "",
                      example: "",
                      trap: "",
                    });
                  }}
                >
                  Batal edit
                </AdminButton>
              )}
              <AdminButton type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : editingMat ? "Perbarui kartu" : "Tambah kartu"}
              </AdminButton>
            </div>
          </form>
        </div>
      </AdminModal>

      <AdminConfirmDialog
        open={delSubtest !== null}
        onClose={() => setDelSubtest(null)}
        title="Hapus subtes"
        description={
          <>
            Subtes <strong>{delSubtest?.name}</strong> beserta seluruh bab, materi, dan soal di
            dalamnya akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus subtes"
        onConfirm={async () => {
          if (!delSubtest) return;
          try {
            await api.adminDeleteSubtest(delSubtest.id);
            notify(`Subtes "${delSubtest.name}" dihapus`);
            curriculum.reload();
          } catch (err) {
            notify(err instanceof Error ? err.message : "Gagal menghapus subtes", "error");
          }
        }}
      />

      <AdminConfirmDialog
        open={delChapter !== null}
        onClose={() => setDelChapter(null)}
        title="Hapus bab"
        description={
          <>
            Bab <strong>{delChapter?.title}</strong> beserta seluruh kartu materi dan soal terkait
            akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus bab"
        onConfirm={async () => {
          if (!delChapter) return;
          try {
            await api.adminDeleteChapter(delChapter.id);
            notify(`Bab "${delChapter.title}" dihapus`);
            curriculum.reload();
          } catch (err) {
            notify(err instanceof Error ? err.message : "Gagal menghapus bab", "error");
          }
        }}
      />
    </div>
  );
}
