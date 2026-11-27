import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { api } from "../../api";
import { campusLogoOf } from "../../components/PixelSprites";
import { INTERESTS } from "../../data/campuses";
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

/** Resize uploaded logo image proportionally (max 256px) to a compact Data URL. */
function readLogoAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("File harus berupa gambar (PNG, JPG, WebP, atau SVG)."));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      reject(new Error("Ukuran file maksimal 4 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const rawUrl = String(reader.result ?? "");
      if (file.type === "image/svg+xml") {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Gambar tidak valid."));
      img.onload = () => {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function CampusLogoThumb({
  campus,
  size = "sm",
}: {
  campus: Pick<AdminCampus, "id" | "short" | "logoUrl">;
  size?: "sm" | "md";
}) {
  const src = campus.logoUrl || campusLogoOf(campus.id);
  const dim = size === "md" ? "size-11 p-1.5" : "size-8 p-1";

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border border-[#e6e0d4] bg-white ${dim}`}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-contain" />
      ) : (
        <span className="text-xs font-semibold text-[#5f6778]">{campus.short.slice(0, 4)}</span>
      )}
    </span>
  );
}

const FIELD_LABEL: Record<string, string> = Object.fromEntries(
  INTERESTS.map((i) => [i.id, i.label]),
);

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
  const [cLogoUrl, setCLogoUrl] = useState("");
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Major modal
  const [majorModal, setMajorModal] = useState<{
    mode: "create" | "edit";
    campusId: string;
    campusName: string;
    item?: AdminMajor;
  } | null>(null);
  const [mName, setMName] = useState("");
  const [mFaculty, setMFaculty] = useState("");
  const [mField, setMField] = useState("teknologi");
  const [mFocus, setMFocus] = useState("pu");

  const [saving, setSaving] = useState(false);
  const [delCampus, setDelCampus] = useState<AdminCampus | null>(null);
  const [delMajor, setDelMajor] = useState<AdminMajor | null>(null);

  const openCreateCampus = () => {
    setCName("");
    setCShort("");
    setCCity("");
    setCLogoUrl("");
    setLogoError(null);
    setCampusModal({ mode: "create" });
  };

  const openEditCampus = (c: AdminCampus) => {
    setCName(c.name);
    setCShort(c.short);
    setCCity(c.city);
    setCLogoUrl(c.logoUrl ?? campusLogoOf(c.id) ?? "");
    setLogoError(null);
    setCampusModal({ mode: "edit", item: c });
  };

  const handleLogoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLogoError(null);
    try {
      const dataUrl = await readLogoAsDataUrl(file);
      setCLogoUrl(dataUrl);
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : "Gagal memproses gambar.");
    }
  };

  const saveCampus = async (e: FormEvent) => {
    e.preventDefault();
    if (!campusModal) return;
    setSaving(true);
    try {
      const payload = {
        name: cName,
        short: cShort,
        city: cCity,
        logoUrl: cLogoUrl.trim() ? cLogoUrl.trim() : null,
      };
      if (campusModal.mode === "create") {
        await api.adminCreateCampus(payload);
        notify(`Kampus "${cName}" ditambahkan`);
      } else if (campusModal.item) {
        await api.adminUpdateCampus(campusModal.item.id, payload);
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
    setMFaculty("");
    setMField("teknologi");
    setMFocus("pu");
    setMajorModal({ mode: "create", campusId: c.id, campusName: c.name });
  };

  const openEditMajor = (c: AdminCampus, m: AdminMajor) => {
    setMName(m.name);
    setMFaculty(m.faculty ?? "");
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
          faculty: mFaculty,
          field: mField,
          focusSubtest: mFocus,
        });
        notify(`Jurusan "${mName}" ditambahkan`);
      } else if (majorModal.item) {
        await api.adminUpdateMajor(majorModal.item.id, {
          name: mName,
          faculty: mFaculty,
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
        description="Pilih kampus di kiri untuk mengelola logo, fakultas, dan daftar program studi"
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
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                          active ? "bg-[#f6f1e6]" : "hover:bg-[#faf8f4]"
                        }`}
                      >
                        <CampusLogoThumb campus={c} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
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
                  <div className="flex items-center gap-3">
                    <CampusLogoThumb campus={activeCampus} size="md" />
                    <div>
                      <h2 className="text-base font-semibold text-[#1f2636]">
                        {activeCampus.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#7b8394]">
                        {activeCampus.short} · {activeCampus.city} · {activeCampus.userCount}{" "}
                        peminat
                      </p>
                    </div>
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
                          <th className="px-3 py-2.5">Fakultas</th>
                          <th className="px-3 py-2.5">Bidang minat</th>
                          <th className="px-3 py-2.5">Fokus</th>
                          <th className="px-3 py-2.5 text-right">Siswa</th>
                          <th className="px-5 py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0ece3]">
                        {activeCampus.majors.map((m) => (
                          <tr key={m.id} className="hover:bg-[#faf8f4]">
                            <td className="px-5 py-3 font-medium text-[#1f2636]">{m.name}</td>
                            <td className="px-3 py-3 text-xs font-medium text-[#3b4255]">
                              {m.faculty || "—"}
                            </td>
                            <td className="px-3 py-3 text-xs text-[#5f6778]">
                              {FIELD_LABEL[m.field] ?? m.field}
                            </td>
                            <td className="px-3 py-3">
                              <QuietTag tone="gold">{m.focusSubtest.toUpperCase()}</QuietTag>
                            </td>
                            <td className="px-3 py-3 text-right text-xs text-[#4a5366] tabular-nums">
                              {m.userCount}
                            </td>
                            <td className="px-5 py-3 text-right whitespace-nowrap">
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
                <EmptyState
                  title="Pilih kampus"
                  description="Pilih salah satu kampus di daftar kiri"
                />
              </div>
            )}
          </AdminPanel>
        </div>
      )}

      {/* Campus Modal (with Logo Upload / URL + Live Preview) */}
      <AdminModal
        open={campusModal !== null}
        onClose={() => setCampusModal(null)}
        title={campusModal?.mode === "edit" ? "Edit kampus" : "Tambah kampus"}
      >
        <form onSubmit={saveCampus} className="space-y-4">
          {/* Logo picker */}
          <div>
            <p className="mb-1.5 text-xs font-medium text-[#3b4255]">Logo universitas</p>
            <div className="flex items-center gap-3.5 rounded-lg border border-[#ece7dc] bg-[#faf8f4] p-3">
              <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#e6e0d4] bg-white p-1.5">
                {cLogoUrl ? (
                  <img
                    src={cLogoUrl}
                    alt="Preview logo"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-semibold text-[#8d94a3]">
                    {cShort.trim().slice(0, 4).toUpperCase() || "Logo"}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => void handleLogoFile(e)}
                    className="hidden"
                  />
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload gambar
                  </AdminButton>
                  {cLogoUrl && (
                    <AdminButton
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCLogoUrl("");
                        setLogoError(null);
                      }}
                    >
                      Hapus logo
                    </AdminButton>
                  )}
                </div>
                <p className="text-xs text-[#7b8394]">PNG, JPG, WebP, atau SVG (maks. 4 MB)</p>
              </div>
            </div>
            {logoError && <p className="mt-1 text-xs text-[#b43c35]">{logoError}</p>}
          </div>

          <AdminInput
            label="Atau tempel URL logo (opsional)"
            value={cLogoUrl.startsWith("data:") ? "" : cLogoUrl}
            onChange={(e) => {
              setLogoError(null);
              setCLogoUrl(e.target.value);
            }}
            placeholder="https://... atau /images/logos/itb.png"
            hint={
              cLogoUrl.startsWith("data:")
                ? "Logo diambil dari file yang di-upload. Ketik URL jika ingin menggantinya."
                : undefined
            }
          />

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

      {/* Major Modal (with Fakultas + Bidang minat for AI + Fokus subtes) */}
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

          <AdminInput
            label="Fakultas"
            value={mFaculty}
            onChange={(e) => setMFaculty(e.target.value)}
            placeholder="STEI, Fasilkom, Fakultas Kedokteran, dll."
            required
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelect
              label="Bidang minat (rekomendasi AI)"
              value={mField}
              onChange={(e) => setMField(e.target.value)}
            >
              {INTERESTS.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.label}
                </option>
              ))}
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
