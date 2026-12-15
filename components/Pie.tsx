import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Pie() {
  const categorias = await prisma.categoria.findMany({ orderBy: { nombre: "asc" } });

  return (
    <footer className="mt-16 bg-carbon text-white print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <p className="titulo text-3xl">
            Street Flow <span className="bg-rojo px-1 py-0.5 align-middle text-[8px]">CR</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Cultura de calle y ropa urbana. Conectamos a la comunidad del skateboarding en Costa Rica.
          </p>
        </div>

        <div>
          <p className="etiqueta">Categorías</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {categorias.map((c) => (
              <li key={c.id}>
                <Link href={`/productos?categoria=${c.slug}`} className="transition hover:text-white">
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="etiqueta">Atención y envíos</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li>Envíos a todo Costa Rica</li>
            <li>Precios en colones (₡ CRC)</li>
            <li>soporte@streetflow.cr</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="etiqueta mx-auto max-w-7xl px-6 py-5 text-white/50">
          © 2026 Street Flow · Todos los derechos reservados
        </p>
      </div>
    </footer>
  );
}
