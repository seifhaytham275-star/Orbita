import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "استعادة كلمة المرور | Orbita",
  robots: { index: false, follow: true }
};

export default function ForgotPasswordLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
