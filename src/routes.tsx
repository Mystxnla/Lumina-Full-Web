import { Suspense, lazy, type ComponentType, type ReactNode } from "react";
import { Outlet, ScrollRestoration, createBrowserRouter } from "react-router";
import { ADMIN_PORTAL_SLUG } from "./config";
import { ProtectedRoute } from "./app/auth/ProtectedRoute";
import { ScreenLoading } from "./app/components/ScreenState";
import { AppLayout } from "./app/layouts/AppLayout";

// Helper untuk lazy-load named export tanpa boilerplate.
function lazyNamed<T extends Record<string, ComponentType<any>>, K extends keyof T>(
  loader: () => Promise<T>,
  name: K,
) {
  return lazy(() => loader().then((m) => ({ default: m[name] })));
}

function withSuspense(node: ReactNode, dark = false) {
  return <Suspense fallback={<ScreenLoading label="Memuat halaman" dark={dark} />}>{node}</Suspense>;
}

const LandingPage = lazyNamed(() => import("./landing/LandingPage"), "LandingPage");
const ShellLayout = lazyNamed(() => import("./app/layouts/ShellLayout"), "ShellLayout");

const LoginScreen = lazyNamed(() => import("./app/screens/LoginScreen"), "LoginScreen");
const RegisterScreen = lazyNamed(() => import("./app/screens/RegisterScreen"), "RegisterScreen");
const CampusScreen = lazyNamed(() => import("./app/screens/CampusScreen"), "CampusScreen");
const DiagnosticScreen = lazyNamed(
  () => import("./app/screens/DiagnosticScreen"),
  "DiagnosticScreen",
);
const WeaknessScreen = lazyNamed(() => import("./app/screens/WeaknessScreen"), "WeaknessScreen");
const RecommendScreen = lazyNamed(
  () => import("./app/screens/RecommendScreen"),
  "RecommendScreen",
);
const MapScreen = lazyNamed(() => import("./app/screens/MapScreen"), "MapScreen");
const TryoutLobbyScreen = lazyNamed(
  () => import("./app/screens/TryoutLobbyScreen"),
  "TryoutLobbyScreen",
);
const TryoutExamScreen = lazyNamed(
  () => import("./app/screens/TryoutExamScreen"),
  "TryoutExamScreen",
);
const SkillTreeScreen = lazyNamed(
  () => import("./app/screens/SkillTreeScreen"),
  "SkillTreeScreen",
);
const LogbookScreen = lazyNamed(() => import("./app/screens/LogbookScreen"), "LogbookScreen");
const ChapterScreen = lazyNamed(() => import("./app/screens/ChapterScreen"), "ChapterScreen");
const LearnScreen = lazyNamed(() => import("./app/screens/LearnScreen"), "LearnScreen");
const StageScreen = lazyNamed(() => import("./app/screens/StageScreen"), "StageScreen");
const EndingScreen = lazyNamed(() => import("./app/screens/EndingScreen"), "EndingScreen");
const NotFoundScreen = lazyNamed(() => import("./app/screens/EndingScreen"), "NotFoundScreen");

const AdminLayout = lazyNamed(() => import("./app/admin/AdminLayout"), "AdminLayout");
const AdminLoginScreen = lazyNamed(
  () => import("./app/admin/screens/AdminLoginScreen"),
  "AdminLoginScreen",
);
const AdminOverviewScreen = lazyNamed(
  () => import("./app/admin/screens/AdminOverviewScreen"),
  "AdminOverviewScreen",
);
const AdminUsersScreen = lazyNamed(
  () => import("./app/admin/screens/AdminUsersScreen"),
  "AdminUsersScreen",
);
const AdminCurriculumScreen = lazyNamed(
  () => import("./app/admin/screens/AdminCurriculumScreen"),
  "AdminCurriculumScreen",
);
const AdminQuestionsScreen = lazyNamed(
  () => import("./app/admin/screens/AdminQuestionsScreen"),
  "AdminQuestionsScreen",
);
const AdminCampusesScreen = lazyNamed(
  () => import("./app/admin/screens/AdminCampusesScreen"),
  "AdminCampusesScreen",
);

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
        { path: "/", element: withSuspense(<LandingPage />) },
        {
          Component: AppLayout,
          children: [
            { path: "masuk", element: withSuspense(<LoginScreen />, true) },
            { path: "daftar", element: withSuspense(<RegisterScreen />, true) },
            {
              path: "kampus",
              element: (
                <ProtectedRoute>{withSuspense(<CampusScreen />)}</ProtectedRoute>
              ),
            },
            {
              path: "diagnostik",
              element: (
                <ProtectedRoute requires={["campusDecision"]}>
                  {withSuspense(<DiagnosticScreen />, true)}
                </ProtectedRoute>
              ),
            },
            {
              // Layar dengan sidebar
              element: (
                <ProtectedRoute requires={[...tested]}>
                  {withSuspense(<ShellLayout />, true)}
                </ProtectedRoute>
              ),
              children: [
                { path: "kelemahan", element: withSuspense(<WeaknessScreen />, true) },
                // S13 Jalur B: rekomendasi kampus dari AI setelah diagnostik.
                { path: "rekomendasi", element: withSuspense(<RecommendScreen />, true) },
                {
                  path: "peta",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      {withSuspense(<MapScreen />, true)}
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "tryout",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      {withSuspense(<TryoutLobbyScreen />, true)}
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "pohon-skill",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      {withSuspense(<SkillTreeScreen />, true)}
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "logbook",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      {withSuspense(<LogbookScreen />, true)}
                    </ProtectedRoute>
                  ),
                },
                {
                  path: "bab/:id",
                  element: (
                    <ProtectedRoute requires={[...ready]}>
                      {withSuspense(<ChapterScreen />)}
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
                  {withSuspense(<LearnScreen />)}
                </ProtectedRoute>
              ),
            },
            {
              path: "bab/:id/latsol",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  {withSuspense(<StageScreen stage="latsol" />)}
                </ProtectedRoute>
              ),
            },
            {
              path: "bab/:id/review",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  {withSuspense(<StageScreen key="review" stage="review" />)}
                </ProtectedRoute>
              ),
            },
            {
              path: "tryout/:packageId",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  {withSuspense(<TryoutExamScreen />, true)}
                </ProtectedRoute>
              ),
            },
            ...(ADMIN_PORTAL_SLUG
              ? [
                  {
                    path: ADMIN_PORTAL_SLUG,
                    element: withSuspense(<AdminLoginScreen />, true),
                  },
                ]
              : []),
            {
              path: "admin",
              element: (
                <ProtectedRoute requires={["admin"]}>
                  {withSuspense(<AdminLayout />)}
                </ProtectedRoute>
              ),
              children: [
                { index: true, element: withSuspense(<AdminOverviewScreen />) },
                { path: "pengguna", element: withSuspense(<AdminUsersScreen />) },
                { path: "kurikulum", element: withSuspense(<AdminCurriculumScreen />) },
                { path: "soal", element: withSuspense(<AdminQuestionsScreen />) },
                { path: "kampus", element: withSuspense(<AdminCampusesScreen />) },
              ],
            },
            {
              path: "ending",
              element: (
                <ProtectedRoute requires={[...ready]}>
                  {withSuspense(<EndingScreen />, true)}
                </ProtectedRoute>
              ),
            },
            { path: "*", element: withSuspense(<NotFoundScreen />) },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);
