import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { ROUTES } from "@/config";
import { ScreenLoading } from "../components/ScreenState";
import { useAuth } from "./AuthProvider";

/**
 * campusDecision: sudah memilih kampus, atau memilih "belum tahu" (Jalur B).
 * campus: kampus benar-benar sudah dipilih.
 * admin: hanya user dengan role ADMIN yang boleh masuk.
 */
type Requirement = "campusDecision" | "campus" | "diagnostic" | "admin";

/**
 * Route guard (FR-1.3). Tanpa session, user dibawa ke S1.
 * `requires` memastikan langkah sebelumnya sudah dilewati, misalnya peta butuh kampus dan diagnostik.
 */
export function ProtectedRoute({
  children,
  requires = [],
}: {
  children: ReactNode;
  requires?: Requirement[];
}) {
  const { status, user, nextRoute } = useAuth();
  const location = useLocation();

  if (status === "checking") return <ScreenLoading label="Memeriksa sesi" />;
  if (status === "unauthenticated" || !user) {
    const target = requires.includes("admin") ? ROUTES.adminLogin : ROUTES.login;
    return <Navigate to={target} replace state={{ from: location.pathname }} />;
  }
  if (requires.includes("admin") && user.role !== "ADMIN") {
    return <Navigate to={nextRoute === "/admin" ? ROUTES.continueDefault : nextRoute} replace />;
  }
  const decided = Boolean(user.campusId) || user.campusUndecided;
  if ((requires.includes("campusDecision") || requires.includes("campus")) && !decided) {
    return <Navigate to="/kampus" replace />;
  }
  if (requires.includes("diagnostic") && !user.diagnosticDone)
    return <Navigate to="/diagnostik" replace />;
  if (requires.includes("campus") && !user.campusId) {
    // Jalur B: belum punya kampus, tapi diagnostik sudah: arahkan ke rekomendasi.
    return <Navigate to={user.diagnosticDone ? "/rekomendasi" : "/diagnostik"} replace />;
  }
  return <>{children}</>;
}
