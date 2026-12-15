import Link from "next/link";
import { usuarioActual } from "@/lib/auth";
import { cerrarSesion } from "@/actions/auth";

const enlace = "etiqueta text-tinta transition hover:text-rojo";

export default async function Cabecera() {
  const usuario = await usuarioActual();

  return (
    <header className="border-b border-borde bg-white print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="titulo text-2xl">
            Street <span className="text-rojo">Flow</span>
          </span>
          <span className="bg-rojo px-1 py-0.5 text-[8px] font-bold text-white">CR</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-6">
          <Link href="/productos" className={enlace}>Catálogo</Link>
          <Link href="/" className={enlace}>Home</Link>
          {usuario && <Link href="/pedidos" className={enlace}>Mis pedidos</Link>}
          {usuario?.rol === "ADMIN" && <Link href="/admin" className={enlace}>Administración</Link>}

        </nav>

        <div className="flex items-center gap-4">
          {usuario ? (
            <>
              <span className="hidden text-sm text-gris sm:inline">Hola, {usuario.nombre}</span>
              <form action={cerrarSesion}>
                <button className={enlace}>Salir</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={enlace}>Iniciar sesión</Link>
              <Link href="/registro" className="btn-rojo !px-4 !py-2 !text-xs">Registrarse</Link>
            </>
          )}
          <Link href="/carrito" aria-label="Carrito" className="text-tinta transition hover:text-rojo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
