"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/auth";
import type { EstadoOrden } from "@/app/generated/prisma/enums";
import type { TipoMovimiento } from "@/app/generated/prisma/enums";
import { z } from "zod";


const TRANSICIONES: Record<EstadoOrden, EstadoOrden[]> = {
  RECIBIDO: ["PAGADO", "CANCELADO"],
  PAGADO: ["ENVIADO", "CANCELADO"],
  ENVIADO: ["ENTREGADO"],
  ENTREGADO: [],
  CANCELADO: [],
};

export async function cambiarEstadoPedido(formData: FormData) {
  await requerirAdmin(); 

  const id = Number(formData.get("ordenId"));
  const nuevo = String(formData.get("estado")) as EstadoOrden;

  const orden = await prisma.orden.findUnique({ where: { id }, include: { items: true } });
  if (!orden) redirect("/admin/pedidos");

  const permitidos = TRANSICIONES[orden.estado];
  if (!permitidos.includes(nuevo)) {
    redirect(`/admin/pedidos/${id}?error=${encodeURIComponent("Ese cambio de estado no está permitido.")}`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.orden.update({ where: { id }, data: { estado: nuevo } });

    
    if (nuevo === "CANCELADO") {
      for (const item of orden.items) {
        if (item.varianteId !== null) {
          await tx.variante.update({
            where: { id: item.varianteId },
            data: { stock: { increment: item.cantidad } },
          });
        }
      }
    }
  });

  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect(`/admin/pedidos/${id}`);
}

const esquemaMovimiento = z.object({
  varianteId: z.coerce.number().int().positive(),
  tipo: z.enum(["ENTRADA", "MERMA", "DEVOLUCION", "AJUSTE"]),
  cantidad: z.coerce.number().int().refine((n) => n !== 0, "La cantidad no puede ser 0"),
  motivo: z.string().trim().min(3, "Escribe un motivo").max(300),
});

const SIGNO: Record<TipoMovimiento, "+" | "-" | "+-"> ={
  ENTRADA: "+",
  DEVOLUCION: "+",
  MERMA: "-",
  AJUSTE: "+-"
};

export async function registrarMovimiento(formData: FormData){
  const admin = await requerirAdmin();

  const datos = esquemaMovimiento.safeParse({
    varianteId: formData.get("varianteId"),
    tipo: formData.get("tipo"),
    cantidad: formData.get("cantidad"),
    motivo: formData.get("motivo")
  });
  if (!datos.success){
    redirect(`/admin/inventario?error=${encodeURIComponent(datos.error.issues[0].message)}`);
  }
  const { varianteId, tipo, motivo } = datos.data;
  const magnitud = Math.abs(datos.data.cantidad);
  const signo = SIGNO[tipo];


  const delta =
  signo === "+" ? magnitud : signo === "-" ? -magnitud : datos.data.cantidad;

  let error: string | null = null;
  try {
    await prisma.$transaction(async(tx) =>{
      const actualizadas = await tx.variante.updateMany({
        where: { id: varianteId, ...(delta < 0 ? {stock: {gte: -delta}}: {})},
        data: { stock: { increment: delta } }
      });
      if (actualizadas.count === 0) throw new Error("No hay Stock para ese cambio")

      const variante = await tx.variante.findUniqueOrThrow({
        where: { id: varianteId },
        select: { stock: true},
      });

      await tx.movimientoInventario.create({
        data: {varianteId, usuarioId: admin.id, tipo, cantidad: delta, motivo, stockFinal: variante.stock},
      });
    });
  } catch (e) {
    error = e instanceof Error ? e.message : "No se puede registrar el movimiento.";  
  }

  if (error) redirect(`/admin/inventario?error=${encodeURIComponent(error)}`);

  revalidatePath("/admin/inventario");
  revalidatePath("/admin");
  redirect("/admin/inventario");
}


