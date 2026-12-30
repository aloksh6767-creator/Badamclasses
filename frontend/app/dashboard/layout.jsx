export const metadata = {
  title: "Student Dashboard",
  robots: { index: false, follow: false }
};

import ProtectedRoute from "@/components/ProtectedRoute";

export default function DashboardLayout({ children }) {
  return <ProtectedRoute mode="student">{children}</ProtectedRoute>;
}
