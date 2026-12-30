export const metadata = {
  title: "Live Class",
  robots: { index: false, follow: false }
};

import ProtectedRoute from "@/components/ProtectedRoute";

export default function ProtectedLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
