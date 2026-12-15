import { prisma } from "@/lib/prisma";
import { obtenerCarrito } from "@/lib/data/carrito";

export async function datosCheckout(usuarioId: number) {
  const [carrito, direcciones, tarifas, iva] = await Promise.all([
    obtenerCarrito(usuarioId),
    prisma.direccion.findMany({ where: { usuarioId }, orderBy: { id: "asc" } }),
    prisma.tarifaEnvio.findMany({ orderBy: { provincia: "asc" } }),
    prisma.parametro.findUnique({ where: { clave: "IVA" } }),
  ]);

  return {
    carrito,
    direcciones,
    tarifas: tarifas.map((t) => ({ provincia: t.provincia, monto: Number(t.monto) })),
    ivaPct: Number(iva?.valor ?? 13),
  };
}
