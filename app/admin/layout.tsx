import Link from "next/link";
import type { ReactNode } from "react";
import { requerirAdmin } from "@/lib/auth";
import { cerrarSesion } from "@/actions/auth";
import NavAdmin from "@/components/admin/NavAdmin";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requerirAdmin();

  return (
    <div className="min-h-screen bg-humo lg:flex">
      <aside className="flex flex-col gap-6 border-b border-borde bg-white p-5 print:hidden lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="titulo text-2xl">
            Street <span className="text-rojo">Flow</span>
          </span>
          <span className="bg-rojo px-1 py-0.5 text-[8px] font-bold text-white">ADMIN</span>
        </Link>

        <NavAdmin />

        <div className="space-y-3 border-t border-borde pt-5 lg:mt-auto">
          <p className="text-sm">
            <span className="etiqueta block text-gris">Sesión</span>
            {admin.nombre}
          </p>
          <Link href="/productos" className="etiqueta block text-tinta hover:text-rojo">← Ir a la tienda</Link>
          <form action={cerrarSesion}>
            <button className="etiqueta text-gris hover:text-rojo">Cerrar sesión</button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
