"use client";

import { usePathname } from "next/navigation";
import Footer from "../Layout1/Footer";
// Importamos tu Footer original

export default function FooterWrapper() {
  const pathname = usePathname();

  const isHidden = pathname.startsWith("/admin") || pathname.startsWith("/content/login");

  if (isHidden) return null;

  return <Footer />;
}