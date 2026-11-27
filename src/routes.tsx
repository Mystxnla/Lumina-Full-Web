import { Outlet, ScrollRestoration, createBrowserRouter } from "react-router";
import { ADMIN_PORTAL_SLUG } from "./config";
import { LandingPage } from "./landing/LandingPage";
import { ProtectedRoute } from "./app/auth/ProtectedRoute";
import { AppLayout } from "./app/layouts/AppLayout";
import { ShellLayout } from "./app/layouts/ShellLayout";
import { CampusScreen } from "./app/screens/CampusScreen";
import { ChapterScreen } from "./app/screens/ChapterScreen";
import { DiagnosticScreen } from "./app/screens/DiagnosticScreen";
import { EndingScreen, NotFoundScreen } from "./app/screens/EndingScreen";
import { LearnScreen } from "./app/screens/LearnScreen";
import { LoginScreen } from "./app/screens/LoginScreen";
import { RegisterScreen } from "./app/screens/RegisterScreen";
import { MapScreen } from "./app/screens/MapScreen";
import { SkillTreeScreen } from "./app/screens/SkillTreeScreen";
import { LogbookScreen } from "./app/screens/LogbookScreen";
import { RecommendScreen } from "./app/screens/RecommendScreen";
import { StageScreen } from "./app/screens/StageScreen";
import { TryoutExamScreen } from "./app/screens/TryoutExamScreen";
import { TryoutLobbyScreen } from "./app/screens/TryoutLobbyScreen";
import { WeaknessScreen } from "./app/screens/WeaknessScreen";
import { AdminLayout } from "./app/admin/AdminLayout";
import { AdminCampusesScreen } from "./app/admin/screens/AdminCampusesScreen";
import { AdminCurriculumScreen } from "./app/admin/screens/AdminCurriculumScreen";
import { AdminLoginScreen } from "./app/admin/screens/AdminLoginScreen";
import { AdminOverviewScreen } from "./app/admin/screens/AdminOverviewScreen";
import { AdminQuestionsScreen } from "./app/admin/screens/AdminQuestionsScreen";
import { AdminUsersScreen } from "./app/admin/screens/AdminUsersScreen";

function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

const ready = ["campus", "diagnostic"] as const;
const tested = ["campusDecision", "diagnostic"] as const;

// "/" adalah landing page (src/landing); rute lain adalah aplikasi (src/app).
// Semua rute aplikasi selain "/masuk" dan "/daftar" dilindungi (PRD Frontend bagian 5).
export const router = createBrowserRouter(
  [
    {
      Component: Root,
      children: [
        { path: "/", Component: LandingPage },
        {
          Component: AppLayout,
          children: [
            { path: "masuk", Component: LoginScreen },
            { path: "daftar", Component: RegisterScreen },
            {
              path: "kampus",
              element: (
                <ProtectedRoute>
                  <CampusScreen />
                </ProtectedRoute>
              ),
            },
            {
              path: "diagnostik",
              element: (
                <ProtectedRoute requires={["campusDecision"]}>
                  <DiagnosticScreen />
                </ProtectedRoute>
              ),
            },
            {
              // Layar dengan sidebar
              element: (
                <ProtectedRoute requires={[...tested]}>
                  <ShellLayout />
                </ProtectedRoute>
              ),
              children: [
                { path: "kelemahan", Component: WeaknessScreen },
                // S13 Jalur B: rekomendasi kampus dari AI setelah diagnostik.
                { path: "rekomendasi", Component: RecommendScreen },
                {
                  path: "peta",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      <MapScreen />
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "tryout",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      <TryoutLobbyScreen />
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "pohon-skill",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      <SkillTreeScreen />
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "logbook",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      <LogbookScreen />
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "bab/:id",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      <ChapterScreen />
                    </ProtectedRoute>
                  ),
                },
              ],
            },
            // Layar fokus tanpa sidebar
            {
              path: "bab/:id/belajar",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  <LearnScreen />
                </ProtectedRoute>
              ),
            },
            {
              path: "bab/:id/latsol",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  <StageScreen stage="latsol" />
                </ProtectedRoute>
              ),
            },
            {
              path: "bab/:id/review",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  <StageScreen key="review" stage="review" />
                </ProtectedRoute>
              ),
            },
            {
              path: "tryout/:packageId",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  <TryoutExamScreen />
                </ProtectedRoute>
              ),
            },
            ...(ADMIN_PORTAL_SLUG
              ? [{ path: ADMIN_PORTAL_SLUG, Component: AdminLoginScreen }]
              : []),
            {
              path: "admin",
              element: (
                <ProtectedRoute requires={["admin"]}>
                  <AdminLayout />
                </ProtectedRoute>
              ),
              children: [
                { index: true, Component: AdminOverviewScreen },
                { path: "pengguna", Component: AdminUsersScreen },
                { path: "kurikulum", Component: AdminCurriculumScreen },
                { path: "soal", Component: AdminQuestionsScreen },
                { path: "kampus", Component: AdminCampusesScreen },
              ],
            },
            {
              path: "ending",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  <EndingScreen />
                </ProtectedRoute>
              ),
            },
            { path: "*", Component: NotFoundScreen },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);
