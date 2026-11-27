import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../api";
import { useApi } from "../../hooks";
import type { AdminAiTestResult } from "../../types";
import {
  AdminButton,
  AdminPageHeader,
  AdminPanel,
  AdminSkeleton,
  QuietTag,
  StatusDot,
} from "../components/AdminPrimitives";

export function AdminOverviewScreen() {
  const overview = useApi(() => api.adminGetOverview(), []);
  const aiStatus = useApi(() => api.adminGetAiStatus(), []);
  const [testingAi, setTestingAi] = useState(false);
  const [aiTest, setAiTest] = useState<AdminAiTestResult | null>(null);

  const runAiTest = async () => {
    setTestingAi(true);
    try {
      const res = await api.adminTestAi();
      setAiTest(res);
      aiStatus.reload();
    } catch (err) {
      setAiTest({
        ok: false,
        model: aiStatus.data?.model ?? "gemini",
        latencyMs: 0,
        error: err instanceof Error ? err.message : "Gagal mengetes koneksi Gemini.",
      });
    } finally {
      setTestingAi(false);
    }
  };

  if (overview.loading && !overview.data) {
    return (
      <div>
        <AdminPageHeader title="Overview" description="Ringkasan aktivitas dan kesiapan konten Lumina" />
        <AdminSkeleton rows={6} />
      </div>
    );
  }

  if (overview.error || !overview.data) {
    return (
      <div>
        <AdminPageHeader title="Overview" />
        <AdminPanel className="p-6">
          <p className="text-sm font-medium text-[#1f2636]">Gagal memuat ringkasan</p>
          <p className="mt-1 text-xs text-[#5f6778]">{overview.error ?? "Terjadi kesalahan di server"}</p>
          <AdminButton variant="secondary" size="sm" className="mt-4" onClick={overview.reload}>
            Coba lagi
          </AdminButton>
        </AdminPanel>
      </div>
    );
  }

  const { stats, topCampuses, subtestReadiness, recentUsers } = overview.data;
  const maxCampusUsers = Math.max(1, ...topCampuses.map((c) => c.userCount));

  const metrics = [
    {
      label: "Total pengguna",
      value: stats.totalUsers,
      meta: `${stats.totalUsers - stats.totalAdmins} siswa · ${stats.totalAdmins} admin`,
    },
    {
      label: "Selesai diagnostik",
      value: `${stats.diagnosticRate}%`,
      meta: `${stats.diagnosticDoneUsers} dari ${stats.totalUsers} pengguna`,
    },
    {
      label: "Konten kurikulum",
      value: `${stats.totalChapters} bab`,
      meta: `${stats.totalSubtests} subtes · ${stats.totalMaterials} kartu materi`,
    },
    {
      label: "Bank soal",
      value: stats.totalQuestions,
      meta: `${stats.totalCampuses} kampus · ${stats.totalMajors} jurusan`,
    },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Ringkasan pengguna, kesiapan konten belajar, dan pilihan kampus"
        actions={
          <AdminButton variant="secondary" size="sm" onClick={overview.reload}>
            Muat ulang
          </AdminButton>
        }
      />

      {/* Unified 4-column metric strip (no multi-colored slop cards) */}
      <AdminPanel className="grid divide-y divide-[#ece7dc] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {metrics.map((m) => (
          <div key={m.label} className="px-5 py-4">
            <p className="text-xs font-medium text-[#5f6778]">{m.label}</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#1f2636] tabular-nums">
              {m.value}
            </p>
            <p className="mt-1 text-xs text-[#7b8394]">{m.meta}</p>
          </div>
        ))}
      </AdminPanel>

      {/* Compact AI (Gemini) Status Bar */}
      {aiStatus.data && (
        <AdminPanel className="mt-4 flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-semibold text-[#1f2636]">Layanan AI</span>
            <StatusDot
              tone={aiStatus.data.configured ? "success" : "gold"}
              label={
                aiStatus.data.configured
                  ? `Aktif · ${aiStatus.data.model}`
                  : "Mode fallback · API key belum diisi"
              }
            />
            <span className="text-[#7b8394] tabular-nums">
              {aiStatus.data.keyCount} key · {aiStatus.data.xrayCacheSize} cache X-Ray
            </span>
            {aiTest && (
              <span
                className={`font-medium ${aiTest.ok ? "text-[#17565f]" : "text-[#b43c35]"}`}
              >
                {aiTest.ok
                  ? `Terhubung (${aiTest.latencyMs} ms)`
                  : `Gagal: ${aiTest.error ?? "tidak diketahui"}`}
              </span>
            )}
          </div>
          <AdminButton variant="secondary" size="sm" disabled={testingAi} onClick={runAiTest}>
            {testingAi ? "Menguji..." : "Uji koneksi"}
          </AdminButton>
        </AdminPanel>
      )}

      {/* Asymmetric 7/5 content grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Subtest Readiness Table (7 cols) */}
        <AdminPanel className="overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#ece7dc] px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#1f2636]">Kesiapan konten subtes</h2>
              <p className="text-xs text-[#7b8394]">Distribusi bab, kartu materi, dan soal</p>
            </div>
            <Link
              to="/admin/kurikulum"
              className="text-xs font-medium text-[#85621e] hover:underline"
            >
              Kelola kurikulum
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                  <th className="px-5 py-2.5">Subtes</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Bab</th>
                  <th className="px-3 py-2.5 text-right">Materi</th>
                  <th className="px-5 py-2.5 text-right">Soal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece3]">
                {subtestReadiness.map((s) => (
                  <tr key={s.id} className="hover:bg-[#faf8f4]">
                    <td className="px-5 py-3">
                      <span className="font-medium text-[#1f2636]">{s.short}</span>
                      <span className="ml-2 text-xs text-[#7b8394]">{s.name}</span>
                    </td>
                    <td className="px-3 py-3">
                      <StatusDot
                        tone={s.implemented ? "success" : "neutral"}
                        label={s.implemented ? "Aktif" : "Segera"}
                      />
                    </td>
                    <td className="px-3 py-3 text-right text-xs text-[#4a5366] tabular-nums">
                      {s.chapterCount}
                    </td>
                    <td className="px-3 py-3 text-right text-xs text-[#4a5366] tabular-nums">
                      {s.materialCount}
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-medium text-[#1f2636] tabular-nums">
                      {s.questionCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>

        {/* Top Campuses Ranked Bars (5 cols) */}
        <AdminPanel className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#ece7dc] px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#1f2636]">Kampus pilihan siswa</h2>
              <p className="text-xs text-[#7b8394]">Berdasarkan target kampus terdaftar</p>
            </div>
            <Link
              to="/admin/kampus"
              className="text-xs font-medium text-[#85621e] hover:underline"
            >
              Kelola kampus
            </Link>
          </div>

          <ul className="divide-y divide-[#f0ece3] px-5">
            {topCampuses.map((c) => {
              const pct = Math.round((c.userCount / maxCampusUsers) * 100);
              return (
                <li key={c.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-[#1f2636]">
                      {c.short}{" "}
                      <span className="font-normal text-[#7b8394]">{c.city}</span>
                    </span>
                    <span className="shrink-0 text-xs font-medium text-[#4a5366] tabular-nums">
                      {c.userCount} siswa
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f0ece3]">
                    <div
                      className="h-full rounded-full bg-[#b08635] transition-[width] duration-300"
                      style={{ width: `${Math.max(c.userCount > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </AdminPanel>
      </div>

      {/* Recent Users Table */}
      <AdminPanel className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#ece7dc] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[#1f2636]">Pengguna terbaru</h2>
            <p className="text-xs text-[#7b8394]">
              {stats.completedChaptersCount} penyelesaian bab tercatat di seluruh akun
            </p>
          </div>
          <Link
            to="/admin/pengguna"
            className="text-xs font-medium text-[#85621e] hover:underline"
          >
            Semua pengguna
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#ece7dc] bg-[#faf8f4] text-xs font-medium text-[#5f6778]">
                <th className="px-5 py-2.5">Nama</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Role</th>
                <th className="px-3 py-2.5">Target kampus</th>
                <th className="px-5 py-2.5">Diagnostik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece3]">
              {recentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#faf8f4]">
                  <td className="px-5 py-3 font-medium text-[#1f2636]">{u.name}</td>
                  <td className="px-3 py-3 text-xs text-[#5f6778]">{u.email}</td>
                  <td className="px-3 py-3">
                    <QuietTag tone={u.role === "ADMIN" ? "gold" : "neutral"}>{u.role}</QuietTag>
                  </td>
                  <td className="px-3 py-3 text-xs text-[#4a5366]">
                    {u.campusShort ? `${u.campusShort} · ${u.majorName ?? "-"}` : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <StatusDot
                      tone={u.diagnosticDone ? "success" : "neutral"}
                      label={u.diagnosticDone ? "Selesai" : "Belum"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </div>
  );
}
