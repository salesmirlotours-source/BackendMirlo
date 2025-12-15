"use client"; // Obligatorio para usar usePathname

import { usePathname } from "next/navigation";
import Header from "../Layout1/Header";
// Importamos tu Header original (ajusta la ruta si es necesario)

export default function HeaderWrapper() {
  const pathname = usePathname();

  // Si la ruta empieza con /admin o /auth, NO mostramos nada
  const isHidden = pathname.startsWith("/admin") || pathname.startsWith("/content/login");

  if (isHidden) return null;

  return <Header />;
}