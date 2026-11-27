import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api";
import { useApi } from "../../hooks";
import type { AdminCampus, AdminMajor } from "../../types";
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
  AdminToast,
  EmptyState,
  QuietTag,
} from "../components/AdminPrimitives";

export function AdminCampusesScreen() {
  const campusesApi = useApi(() => api.adminListCampuses(), []);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);
  const notify = (msg: string, tone: "success" | "error" = "success") => setToast({ msg, tone });

  const allCampuses = campusesApi.data?.campuses ?? [];
  const filteredCampuses = allCampuses.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.short.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!selectedId && filteredCampuses.length > 0) {
      setSelectedId(filteredCampuses[0]!.id);
    } else if (selectedId && !filteredCampuses.some((c) => c.id === selectedId)) {
      setSelectedId(filteredCampuses[0]?.id ?? "");
    }
  }, [filteredCampuses, selectedId]);

  const activeCampus = filteredCampuses.find((c) => c.id === selectedId) ?? null;

  // Campus modal
  const [campusModal, setCampusModal] = useState<{
    mode: "create" | "edit";
    item?: AdminCampus;
  } | null>(null);
  const [cName, setCName] = useState("");
  const [cShort, setCShort] = useState("");
  const [cCity, setCCity] = useState("");

  // Major modal
  const [majorModal, setMajorModal] = useState<{
    mode: "create" | "edit";
    campusId: string;
    campusName: string;
    item?: AdminMajor;
  } | null>(null);
  const [mName, setMName] = useState("");
  const [mField, setMField] = useState("teknologi");
  const [mFocus, setMFocus] = useState("pu");

  const [saving, setSaving] = useState(false);
  const [delCampus, setDelCampus] = useState<AdminCampus | null>(null);
  const [delMajor, setDelMajor] = useState<AdminMajor | null>(null);

  const openCreateCampus = () => {
    setCName("");
    setCShort("");
    setCCity("");
    setCampusModal({ mode: "create" });
  };

  const openEditCampus = (c: AdminCampus) => {
    setCName(c.name);
    setCShort(c.short);
    setCCity(c.city);
    setCampusModal({ mode: "edit", item: c });
  };

  const saveCampus = async (e: FormEvent) => {
    e.preventDefault();
    if (!campusModal) return;
    setSaving(true);
    try {
      if (campusModal.mode === "create") {
        await api.adminCreateCampus({ name: cName, short: cShort, city: cCity });
        notify(`Kampus "${cName}" ditambahkan`);
      } else if (campusModal.item) {
        await api.adminUpdateCampus(campusModal.item.id, {
          name: cName,
          short: cShort,
          city: cCity,
        });
        notify(`Kampus "${cName}" diperbarui`);
      }
      setCampusModal(null);
      campusesApi.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan kampus", "error");
    } finally {
      setSaving(false);
    }
  };

  const openCreateMajor = (c: AdminCampus) => {
    setMName("");
    setMField("teknologi");
    setMFocus("pu");
    setMajorModal({ mode: "create", campusId: c.id, campusName: c.name });
  };

  const openEditMajor = (c: AdminCampus, m: AdminMajor) => {
    setMName(m.name);
    setMField(m.field);
    setMFocus(m.focusSubtest);
    setMajorModal({ mode: "edit", campusId: c.id, campusName: c.name, item: m });
  };

  const saveMajor = async (e: FormEvent) => {
    e.preventDefault();
    if (!majorModal) return;
    setSaving(true);
    try {
      if (majorModal.mode === "create") {
        await api.adminCreateMajor({
          campusId: majorModal.campusId,
          name: mName,
          field: mField,
          focusSubtest: mFocus,
        });
        notify(`Jurusan "${mName}" ditambahkan`);
      } else if (majorModal.item) {
        await api.adminUpdateMajor(majorModal.item.id, {
          name: mName,
          field: mField,
          focusSubtest: mFocus,
        });
        notify(`Jurusan "${mName}" diperbarui`);
      }
      setMajorModal(null);
      campusesApi.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan jurusan", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Kampus & Jurusan"
        description="Pilih kampus di kiri untuk mengelola daftar program studi"
        actions={
          <AdminButton onClick={openCreateCampus}>
            <AdminIconPlus /> Tambah kampus
          </AdminButton>
        }
      />

      <AdminToast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />

      {campusesApi.loading && !campusesApi.data ? (
        <AdminSkeleton rows={6} />
      ) : allCampuses.length === 0 ? (
        <EmptyState
          title="Belum ada kampus"
          description="Tambahkan kampus pertama untuk memulai"
          action={<AdminButton onClick={openCreateCampus}>Tambah kampus</AdminButton>}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left Master List */}
          <AdminPanel className="overflow-hidden lg:col-span-4">
            <div className="border-b border-[#ece7dc] p-3">
              <AdminSearchInput value={search} onChange={setSearch} placeholder="Cari kampus" />
            </div>
            {filteredCampuses.length === 0 ? (
              <p className="p-4 text-xs text-[#7b8394]">Tidak ada kampus yang cocok.</p>
            ) : (
              <ul className="divide-y divide-[#f0ece3]">
                {filteredCampuses.map((c) => {
                  const active = c.id === activeCampus?.id;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(c.id)}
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
                              {c.short}
                            </span>
                            <span className="truncate text-sm font-medium text-[#1f2636]">
                              {c.name}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#7b8394]">
                            {c.city} · {c.majors.length} jurusan
                          </p>
                        </div>
                        <span className="shrink-0 text-xs text-[#7b8394] tabular-nums">
                          {c.userCount}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </AdminPanel>

          {/* Right Detail Panel */}
          <AdminPanel className="overflow-hidden lg:col-span-8">
            {activeCampus ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece7dc] px-5 py-4">
                  <div>
                    <h2 className="text-base font-semibold text-[#1f2636]">{activeCampus.name}</h2>
                    <p className="mt-0.5 text-xs text-[#7b8394]">
                      {activeCampus.short} · {activeCampus.city} · {activeCampus.userCount} peminat
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditCampus(activeCampus)}
                    >
                      Edit kampus
                    </AdminButton>
                    <AdminButton
                      variant="danger"
                      size="sm"
                      onClick={() => setDelCampus(activeCampus)}
                    >
                      Hapus
                    </AdminButton>
                    <AdminButton size="sm" onClick={() => openCreateMajor(activeCampus)}>
                      <AdminIconPlus className="size-3.5" /> Tambah jurusan
                    </AdminButton>
                  </div>
                </div>

                {activeCampus.majors.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title="Belum ada jurusan"
                      description={`Tambahkan program studi untuk ${activeCampus.short}`}
                      action={
                        <AdminButton size="sm" onClick={() => openCreateMajor(activeCampus)}>
                          Tambah jurusan
                        </AdminButton>
                      }
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                          <th className="px-5 py-2.5">Program studi</th>
                          <th className="px-3 py-2.5">Bidang</th>
                          <th className="px-3 py-2.5">Fokus</th>
                          <th className="px-3 py-2.5 text-right">Siswa</th>
                          <th className="px-5 py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0ece3]">
                        {activeCampus.majors.map((m) => (
                          <tr key={m.id} className="hover:bg-[#faf8f4]">
                            <td className="px-5 py-3 font-medium text-[#1f2636]">{m.name}</td>
                            <td className="px-3 py-3 text-xs text-[#4a5366] capitalize">
                              {m.field}
                            </td>
                            <td className="px-3 py-3">
                              <QuietTag tone="gold">{m.focusSubtest.toUpperCase()}</QuietTag>
                            </td>
                            <td className="px-3 py-3 text-right text-xs text-[#4a5366] tabular-nums">
                              {m.userCount}
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <AdminButton
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditMajor(activeCampus, m)}
                                >
                                  Edit
                                </AdminButton>
                                <AdminButton
                                  variant="ghost"
                                  size="sm"
                                  className="text-[#b43c35] hover:bg-[#fdf2f1] hover:text-[#b43c35]"
                                  onClick={() => setDelMajor(m)}
                                >
                                  Hapus
                                </AdminButton>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <div className="p-6">
                <EmptyState title="Pilih kampus" description="Pilih salah satu kampus di daftar kiri" />
              </div>
            )}
          </AdminPanel>
        </div>
      )}

      {/* Campus Modal */}
      <AdminModal
        open={campusModal !== null}
        onClose={() => setCampusModal(null)}
        title={campusModal?.mode === "edit" ? "Edit kampus" : "Tambah kampus"}
      >
        <form onSubmit={saveCampus} className="space-y-4">
          <AdminInput
            label="Nama kampus"
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            placeholder="Institut Teknologi Bandung"
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminInput
              label="Singkatan"
              value={cShort}
              onChange={(e) => setCShort(e.target.value)}
              placeholder="ITB"
              required
            />
            <AdminInput
              label="Kota"
              value={cCity}
              onChange={(e) => setCCity(e.target.value)}
              placeholder="Bandung"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setCampusModal(null)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Major Modal */}
      <AdminModal
        open={majorModal !== null}
        onClose={() => setMajorModal(null)}
        title={majorModal?.mode === "edit" ? "Edit jurusan" : "Tambah jurusan"}
        subtitle={majorModal?.campusName}
      >
        <form onSubmit={saveMajor} className="space-y-4">
          <AdminInput
            label="Nama program studi"
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            placeholder="Teknik Informatika"
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelect
              label="Bidang minat"
              value={mField}
              onChange={(e) => setMField(e.target.value)}
            >
              <option value="teknologi">Teknologi</option>
              <option value="kesehatan">Kesehatan</option>
              <option value="bisnis">Bisnis & Ekonomi</option>
              <option value="sosial">Sosial & Hukum</option>
              <option value="sains">Sains & Riset</option>
              <option value="desain">Desain & Seni</option>
            </AdminSelect>
            <AdminSelect
              label="Fokus subtes"
              value={mFocus}
              onChange={(e) => setMFocus(e.target.value)}
            >
              <option value="pu">PU (Penalaran Umum)</option>
              <option value="pbm">PBM (Bacaan & Menulis)</option>
              <option value="pk">PK (Pengetahuan Kuantitatif)</option>
              <option value="pm">PM (Penalaran Matematika)</option>
            </AdminSelect>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setMajorModal(null)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={delCampus !== null}
        onClose={() => setDelCampus(null)}
        title="Hapus kampus"
        description={
          <>
            Kampus <strong>{delCampus?.name}</strong> beserta seluruh jurusannya akan dihapus.
          </>
        }
        confirmLabel="Hapus kampus"
        onConfirm={async () => {
          if (!delCampus) return;
          try {
            await api.adminDeleteCampus(delCampus.id);
            notify(`Kampus "${delCampus.name}" dihapus`);
            campusesApi.reload();
          } catch (err) {
            notify(err instanceof Error ? err.message : "Gagal menghapus kampus", "error");
          }
        }}
      />

      <AdminConfirmDialog
        open={delMajor !== null}
        onClose={() => setDelMajor(null)}
        title="Hapus jurusan"
        description={
          <>
            Program studi <strong>{delMajor?.name}</strong> akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus jurusan"
        onConfirm={async () => {
          if (!delMajor) return;
          try {
            await api.adminDeleteMajor(delMajor.id);
            notify(`Jurusan "${delMajor.name}" dihapus`);
            campusesApi.reload();
          } catch (err) {
            notify(err instanceof Error ? err.message : "Gagal menghapus jurusan", "error");
          }
        }}
      />
    </div>
  );
}
