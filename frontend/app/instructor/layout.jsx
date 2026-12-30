export const metadata = {
  title: "Instructor Workspace",
  robots: { index: false, follow: false }
};

import ProtectedRoute from "@/components/ProtectedRoute";

export default function ProtectedLayout({ children }) {
  return <ProtectedRoute mode="staff">{children}</ProtectedRoute>;
}
