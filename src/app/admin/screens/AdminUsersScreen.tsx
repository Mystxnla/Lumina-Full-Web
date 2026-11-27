import { useState } from "react";
import { api } from "../../api";
import { useAuth } from "../../auth/AuthProvider";
import { useApi } from "../../hooks";
import type { AdminUserDetail, AdminUserSummary } from "../../types";
import {
  AdminButton,
  AdminConfirmDialog,
  AdminModal,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminSelect,
  AdminSkeleton,
  AdminToast,
  EmptyState,
  QuietTag,
  StatusDot,
} from "../components/AdminPrimitives";

export function AdminUsersScreen() {
  const { user: currentUser } = useAuth();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminUserSummary | null>(null);
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [confirmReset, setConfirmReset] = useState<AdminUserSummary | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminUserSummary | null>(null);

  const list = useApi(
    () => api.adminListUsers({ q: query || undefined, role: roleFilter || undefined }),
    [query, roleFilter],
  );

  const notify = (msg: string, tone: "success" | "error" = "success") => setToast({ msg, tone });

  const openDetail = async (u: AdminUserSummary) => {
    setSelectedUser(u);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await api.adminGetUser(u.id);
      setDetail(res);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal memuat detail pengguna", "error");
      setSelectedUser(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleRole = async (u: AdminUserSummary) => {
    const nextRole = u.role === "ADMIN" ? "USER" : "ADMIN";
    setBusyId(u.id);
    try {
      await api.adminUpdateUserRole(u.id, nextRole);
      notify(`Role ${u.name} diubah menjadi ${nextRole}`);
      setSelectedUser((prev) => (prev && prev.id === u.id ? { ...prev, role: nextRole } : prev));
      setDetail((prev) => (prev && prev.id === u.id ? { ...prev, role: nextRole } : prev));
      list.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal mengubah role", "error");
    } finally {
      setBusyId(null);
    }
  };

  const doReset = async (u: AdminUserSummary) => {
    setBusyId(u.id);
    try {
      await api.adminResetUserProgress(u.id);
      notify(`Progres ${u.name} berhasil direset`);
      setSelectedUser(null);
      setDetail(null);
      list.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal mereset progres", "error");
    } finally {
      setBusyId(null);
    }
  };

  const doDelete = async (u: AdminUserSummary) => {
    setBusyId(u.id);
    try {
      await api.adminDeleteUser(u.id);
      notify(`Akun ${u.name} dihapus`);
      setSelectedUser(null);
      setDetail(null);
      list.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus pengguna", "error");
    } finally {
      setBusyId(null);
    }
  };

  const users = list.data?.users ?? [];
  const isSelectedSelf = selectedUser?.id === currentUser?.id;

  return (
    <div>
      <AdminPageHeader
        title="Pengguna"
        description="Klik salah satu pengguna untuk melihat progres belajar dan mengelola hak akses"
      />

      <AdminToast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />

      {/* Compact single-row filter bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari nama atau email"
          className="w-full sm:w-72"
        />
        <AdminSelect
          aria-label="Filter role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-40"
        >
          <option value="">Semua role</option>
          <option value="USER">Siswa (User)</option>
          <option value="ADMIN">Admin</option>
        </AdminSelect>
        {list.data && (
          <span className="ml-auto text-xs text-[#7b8394] tabular-nums">
            {users.length} pengguna
          </span>
        )}
      </div>

      {list.loading && !list.data ? (
        <AdminSkeleton rows={5} />
      ) : list.error ? (
        <AdminPanel className="p-6">
          <p className="text-sm text-[#b43c35]">{list.error}</p>
          <AdminButton variant="secondary" size="sm" className="mt-3" onClick={list.reload}>
            Coba lagi
          </AdminButton>
        </AdminPanel>
      ) : users.length === 0 ? (
        <EmptyState
          title="Tidak ada pengguna ditemukan"
          description="Coba ubah kata kunci pencarian atau filter role"
        />
      ) : (
        <AdminPanel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                  <th className="px-5 py-2.5">Pengguna</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-3 py-2.5">Target kampus</th>
                  <th className="px-3 py-2.5">Diagnostik</th>
                  <th className="px-3 py-2.5 text-right">Progres</th>
                  <th className="px-5 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece3]">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr
                      key={u.id}
                      onClick={() => void openDetail(u)}
                      className="cursor-pointer transition-colors hover:bg-[#faf8f4]"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#1f2636]">{u.name}</span>
                          {isSelf && <QuietTag tone="gold">Kamu</QuietTag>}
                          {u.isDemo && <QuietTag tone="neutral">Demo</QuietTag>}
                        </div>
                        <p className="text-xs text-[#7b8394]">{u.email}</p>
                      </td>
                      <td className="px-3 py-3">
                        <QuietTag tone={u.role === "ADMIN" ? "gold" : "neutral"}>{u.role}</QuietTag>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#4a5366]">
                        {u.campusShort ? (
                          <span>
                            <strong className="font-medium text-[#1f2636]">{u.campusShort}</strong>{" "}
                            · {u.majorName ?? "-"}
                          </span>
                        ) : u.campusUndecided ? (
                          <span className="text-[#85621e]">Menunggu rekomendasi</span>
                        ) : (
                          <span className="text-[#8d94a3]">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StatusDot
                          tone={u.diagnosticDone ? "success" : "neutral"}
                          label={u.diagnosticDone ? "Selesai" : "Belum"}
                        />
                      </td>
                      <td className="px-3 py-3 text-right text-xs tabular-nums">
                        <span className="font-medium text-[#1f2636]">{u.totalXp} XP</span>
                        <span className="ml-1.5 text-[#7b8394]">({u.chaptersDone} bab)</span>
                      </td>
                      <td
                        className="px-5 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AdminButton variant="secondary" size="sm" onClick={() => void openDetail(u)}>
                          Kelola
                        </AdminButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      )}

      {/* User Detail & Management Modal */}
      <AdminModal
        open={selectedUser !== null}
        onClose={() => {
          setSelectedUser(null);
          setDetail(null);
        }}
        title={selectedUser?.name ?? "Detail pengguna"}
        subtitle={selectedUser ? `${selectedUser.email} · Role ${selectedUser.role}` : undefined}
        wide
      >
        {detailLoading ? (
          <AdminSkeleton rows={4} />
        ) : (
          detail &&
          selectedUser && (
            <div className="space-y-6">
              {/* Quick Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ece7dc] bg-[#faf8f4] px-4 py-3">
                <div className="text-xs text-[#4a5366]">
                  <span className="font-medium text-[#1f2636]">
                    {detail.campusName ?? "Belum memilih kampus"}
                  </span>
                  {detail.majorName && <span> · {detail.majorName}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    disabled={busyId === selectedUser.id || isSelectedSelf}
                    onClick={() => void toggleRole(selectedUser)}
                  >
                    {selectedUser.role === "ADMIN" ? "Turunkan ke User" : "Jadikan Admin"}
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    disabled={busyId === selectedUser.id}
                    onClick={() => setConfirmReset(selectedUser)}
                  >
                    Reset progres
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    size="sm"
                    disabled={busyId === selectedUser.id || isSelectedSelf}
                    onClick={() => setConfirmDelete(selectedUser)}
                  >
                    Hapus akun
                  </AdminButton>
                </div>
              </div>

              {/* Diagnostics */}
              <div>
                <h3 className="text-xs font-semibold text-[#3b4255]">Hasil diagnostik</h3>
                {detail.diagnostics.length === 0 ? (
                  <p className="mt-1.5 text-xs text-[#7b8394]">Belum mengerjakan tes diagnostik.</p>
                ) : (
                  <div className="mt-2 divide-y divide-[#f0ece3] rounded-lg border border-[#ece7dc]">
                    {detail.diagnostics.map((d) => (
                      <div
                        key={d.submateri}
                        className="flex items-center justify-between px-3.5 py-2 text-xs"
                      >
                        <div>
                          <span className="font-medium text-[#1f2636]">{d.submateri}</span>
                          <span className="ml-2 text-[#7b8394]">{d.subtestName}</span>
                        </div>
                        <span
                          className={`font-semibold tabular-nums ${
                            d.percent >= 70 ? "text-[#17565f]" : "text-[#b43c35]"
                          }`}
                        >
                          {d.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chapter Progress */}
              <div>
                <h3 className="text-xs font-semibold text-[#3b4255]">Progres per bab</h3>
                {detail.chapters.length === 0 ? (
                  <p className="mt-1.5 text-xs text-[#7b8394]">Belum ada bab yang dikerjakan.</p>
                ) : (
                  <div className="mt-2 overflow-x-auto rounded-lg border border-[#ece7dc]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#ece7dc] bg-[#faf8f4] text-[#5f6778]">
                        <tr>
                          <th className="px-3 py-2 font-medium">Bab</th>
                          <th className="px-2 py-2 font-medium">Belajar</th>
                          <th className="px-2 py-2 font-medium">Latsol</th>
                          <th className="px-2 py-2 font-medium">Review</th>
                          <th className="px-3 py-2 text-right font-medium">XP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0ece3]">
                        {detail.chapters.map((cp) => (
                          <tr key={cp.chapterId}>
                            <td className="px-3 py-2 font-medium text-[#1f2636]">
                              <span className="mr-1.5 text-[#7b8394]">{cp.subtestShort}</span>
                              {cp.chapterTitle}
                            </td>
                            <td className="px-2 py-2 text-[#4a5366]">{cp.belajar ? "Selesai" : "—"}</td>
                            <td className="px-2 py-2 text-[#4a5366] tabular-nums">
                              {cp.latsolPassed ? `${cp.latsolStars}/3 bintang` : "—"}
                            </td>
                            <td className="px-2 py-2 text-[#4a5366]">{cp.review ? "Selesai" : "—"}</td>
                            <td className="px-3 py-2 text-right font-medium text-[#1f2636] tabular-nums">
                              {cp.xp}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </AdminModal>

      <AdminConfirmDialog
        open={confirmReset !== null}
        onClose={() => setConfirmReset(null)}
        title="Reset progres pengguna"
        description={
          <>
            Seluruh hasil diagnostik, XP, progres bab, dan pilihan kampus milik{" "}
            <strong>{confirmReset?.name}</strong> akan dikosongkan.
          </>
        }
        confirmLabel="Ya, reset"
        onConfirm={() => {
          if (confirmReset) void doReset(confirmReset);
        }}
      />

      <AdminConfirmDialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Hapus akun pengguna"
        description={
          <>
            Akun <strong>{confirmDelete?.name}</strong> ({confirmDelete?.email}) beserta seluruh
            progresnya akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus akun"
        onConfirm={() => {
          if (confirmDelete) void doDelete(confirmDelete);
        }}
      />
    </div>
  );
}
