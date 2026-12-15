import { prisma } from "@/lib/prisma";

// Datos de la pantalla principal: categorías con su cantidad de productos
// publicados, marcas y la tarifa de envío más baja.
export async function datosInicio() {
  const [categorias, marcas, envio] = await Promise.all([
    prisma.categoria.findMany({
      orderBy: { nombre: "asc" },
      select: {
        id: true,
        nombre: true,
        slug: true,
        _count: { select: { productos: { where: { publicado: true } } } },
      },
    }),
    prisma.marca.findMany({ orderBy: { nombre: "asc" }, select: { id: true, nombre: true } }),
    prisma.tarifaEnvio.aggregate({ _min: { monto: true }, _count: true }),
  ]);

  return {
    categorias,
    marcas,
    envioDesde: envio._min.monto ? Number(envio._min.monto) : null,
    provincias: envio._count,
  };
}
