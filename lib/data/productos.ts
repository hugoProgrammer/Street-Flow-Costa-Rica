import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";

export type FiltrosCatalogo = {
  categoria?: string; 
  marca?: string;     
  busqueda?: string;
  min?: number;
  max?: number;
};

export async function listarProductos(f: FiltrosCatalogo = {}) {
  const where: Prisma.ProductoWhereInput = {
    publicado: true,
    ...(f.categoria && { categoria: { slug: f.categoria } }),
    ...(f.marca && { marca: { nombre: f.marca } }),
    ...(f.busqueda && {
  OR: [
    { nombre: { contains: f.busqueda, mode: "insensitive" } },
    { variantes: { some: { sku: { contains: f.busqueda, mode: "insensitive" } } } },
  ],
}),
    ...((f.min !== undefined || f.max !== undefined) && {
      variantes: { some: { precio: { gte: f.min, lte: f.max } } },
    }),
  };
  const productos = await prisma.producto.findMany({
    where,
    include: {
      marca: true,
      categoria: true,
      imagenes: { orderBy: { orden: "asc" }, take: 1 },
      variantes: { select: { precio: true, stock: true } },
    },
    orderBy: { creadoEn: "desc" },
  });
  return productos.map((p) => {
    const precios = p.variantes.map((v) => Number(v.precio));
    return {
      id: p.id,
      slug: p.slug,
      nombre: p.nombre,
      marca: p.marca.nombre,
      categoria: p.categoria.nombre,
      imagen: p.imagenes[0]?.url ?? null,
      precioDesde: precios.length ? Math.min(...precios) : 0,
      disponible: p.variantes.some((v) => v.stock > 0),
      enDrop: p.dropId !== null,
    };
  });
}

export async function listarFiltros() {
  const [categorias, marcas] = await Promise.all([
    prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
    prisma.marca.findMany({ orderBy: { nombre: "asc" } }),
  ]);
  return { categorias, marcas };
}

export async function obtenerProducto(slug: string) {
  const p = await prisma.producto.findFirst({
    where: { slug, publicado: true },
    include: {
      marca: true,
      categoria: true,
      drop: true,
      imagenes: { orderBy: { orden: "asc" } },
      variantes: { orderBy: [{ color: "asc" }, { talla: "asc" }] },
    },
  });
  if (!p) return null;

  return {
    ...p,
    variantes: p.variantes.map((v) => ({ ...v, precio: Number(v.precio) })),
  };
}

