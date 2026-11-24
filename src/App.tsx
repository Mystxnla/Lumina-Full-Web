import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router";
import { AuthProvider } from "./app/auth/AuthProvider";
import { router } from "./routes";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </MotionConfig>
  );
}
