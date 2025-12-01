// src/components/Layout/Header.jsx
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function Header() {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <header className="w-full flex items-center justify-between px-6 py-3 bg-[#F5F1E3]">
      <Link href="/">
        <span className="font-bold text-lg flex items-center gap-2 cursor-pointer">
          {/* Aquí podríamos poner el logo del mirlo */}
          <span>🐦 Mirlo Travel</span>
        </span>
      </Link>

      <nav className="flex items-center gap-4 text-sm">
        <Link href="/tours">Tours</Link>

        {user?.role === "admin" || user?.role === "super_admin" ? (
          <Link href="/admin">Panel admin</Link>
        ) : null}

        {!session && (
          <>
            <Link href="/login">Iniciar sesión</Link>
            <Link href="/register">Registrarse</Link>
          </>
        )}

        {session && (
          <div className="flex items-center gap-3">
            <span className="text-xs">
              {user?.name} · {user?.role}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-xs px-3 py-1 rounded-full bg-[#181818] text-white hover:bg-black"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
