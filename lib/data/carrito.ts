import { prisma } from "@/lib/prisma";

export async function obtenerCarrito(usuarioId: number) {
  const carrito = await prisma.carrito.upsert({
    where: { usuarioId },
    update: {},
    create: { usuarioId },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: {
          variante: {
            include: {
              producto: {
                include: { marca: true, imagenes: { orderBy: { orden: "asc" }, take: 1 } },
              },
            },
          },
        },
      },
    },
  });

    const items = carrito.items.map((i) => {
    const precio = Number(i.variante.precio);
    return {
      id: i.id,
      cantidad: i.cantidad,
      precio,
      subtotal: precio * i.cantidad,
      stock: i.variante.stock,
      talla: i.variante.talla,
      color: i.variante.color,
      nombre: i.variante.producto.nombre,
      slug: i.variante.producto.slug,
      marca: i.variante.producto.marca.nombre,
      imagen: i.variante.producto.imagenes[0]?.url ?? null,
    };
  });

  const total = items.reduce((suma, i) => suma + i.subtotal, 0);
  return { id: carrito.id, items, total };

}