// src/app/page.jsx
import { redirect } from "next/navigation";

export default function RootPage() {
  // Redirección del lado del servidor
  redirect("/content/Home");
}