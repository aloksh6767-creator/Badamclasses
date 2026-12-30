export const metadata = {
  title: "Student Wishlist",
  robots: { index: false, follow: false }
};

import ProtectedRoute from "@/components/ProtectedRoute";

export default function ProtectedLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
