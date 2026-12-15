"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirUsuario } from "@/lib/auth";

export async function agregarAlCarrito(formData: FormData) {
  const usuario = await requerirUsuario(); // si no hay sesión, redirige a /login
  const varianteId = Number(formData.get("varianteId"));
  const cantidad = Math.max(1, Number(formData.get("cantidad")) || 1);

  const variante = await prisma.variante.findUnique({ where: { id: varianteId } });
  if (!variante || variante.stock <= 0) return;

  const carrito = await prisma.carrito.upsert({
    where: { usuarioId: usuario.id },
    update: {},
    create: { usuarioId: usuario.id },
  });

  const existente = await prisma.itemCarrito.findUnique({
    where: { carritoId_varianteId: { carritoId: carrito.id, varianteId } },
  });

  
  const nueva = Math.min((existente?.cantidad ?? 0) + cantidad, variante.stock);

  await prisma.itemCarrito.upsert({
    where: { carritoId_varianteId: { carritoId: carrito.id, varianteId } },
    update: { cantidad: nueva },
    create: { carritoId: carrito.id, varianteId, cantidad: nueva },
  });

  revalidatePath("/carrito");
}

export async function actualizarCantidad(formData: FormData) {
  const usuario = await requerirUsuario();
  const itemId = Number(formData.get("itemId"));
  const cantidad = Number(formData.get("cantidad"));

 
  const item = await prisma.itemCarrito.findFirst({
    where: { id: itemId, carrito: { usuarioId: usuario.id } },
    include: { variante: true },
  });
  if (!item) return;

  if (cantidad <= 0) {
    await prisma.itemCarrito.delete({ where: { id: item.id } });
  } else {
    await prisma.itemCarrito.update({
      where: { id: item.id },
      data: { cantidad: Math.min(cantidad, item.variante.stock) },
    });
  }
  revalidatePath("/carrito");
}

export async function quitarDelCarrito(formData: FormData) {
  const usuario = await requerirUsuario();
  const itemId = Number(formData.get("itemId"));

  await prisma.itemCarrito.deleteMany({
    where: { id: itemId, carrito: { usuarioId: usuario.id } },
  });
  revalidatePath("/carrito");
}