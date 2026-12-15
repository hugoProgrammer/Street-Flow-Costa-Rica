"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const enlaces = [
  { href: "/admin", texto: "Panel principal" },
  { href: "/admin/pedidos", texto: "Pedidos" },
  { href: "/admin/inventario", texto: "Inventario" },
  { href: "/admin/reportes", texto: "Reportes" },
];

// Es un componente de cliente solo para saber en qué página estamos (usePathname)
export default function NavAdmin() {
  const ruta = usePathname();

  return (
    <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
      {enlaces.map((e) => {
        const activo = e.href === "/admin" ? ruta === "/admin" : ruta.startsWith(e.href);
        return (
          <Link
            key={e.href}
            href={e.href}
            className={`etiqueta whitespace-nowrap px-4 py-3 transition ${
              activo ? "bg-rojo text-white" : "text-gris hover:bg-humo hover:text-tinta"
            }`}
          >
            {e.texto}
          </Link>
        );
      })}
    </nav>
  );
}
