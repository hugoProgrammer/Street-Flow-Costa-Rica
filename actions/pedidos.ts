"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirUsuario } from "@/lib/auth";
import { calcularIva } from "@/lib/calculos";

class ErrorPedido extends Error {}

export async function realizarPedido(formData: FormData) {
  const usuario = await requerirUsuario();
  const campo = (nombre: string) => String(formData.get(nombre) ?? "").trim();
  let ordenId: number;

  try {
   
    ordenId = await prisma.$transaction(async (tx) => {
      const carrito = await tx.carrito.findUnique({
        where: { usuarioId: usuario.id },
        include: {
          items: {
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
      if (!carrito || carrito.items.length === 0) throw new ErrorPedido("Tu carrito está vacío.");

      
      const direccionId = campo("direccionId");
      let direccion;
      if (direccionId && direccionId !== "nueva") {
        direccion = await tx.direccion.findFirst({
          where: { id: Number(direccionId), usuarioId: usuario.id },
        });
        if (!direccion) throw new ErrorPedido("La dirección seleccionada no es válida.");
      } else {
        const datos = {
          provincia: campo("provincia"),
          canton: campo("canton"),
          distrito: campo("distrito"),
          detalle: campo("detalle"),
          telefono: campo("telefono"),
        };
        if (Object.values(datos).some((v) => !v)) {
          throw new ErrorPedido("Completa todos los datos de la dirección.");
        }
        direccion = await tx.direccion.create({ data: { ...datos, usuarioId: usuario.id } });
      }

 
      const tarifa = await tx.tarifaEnvio.findUnique({ where: { provincia: direccion.provincia } });
      if (!tarifa) throw new ErrorPedido("No hay envíos disponibles para esa provincia.");
      const parametroIva = await tx.parametro.findUnique({ where: { clave: "IVA" } });
      const ivaPct = Number(parametroIva?.valor ?? 13);

      for (const item of carrito.items) {
        const r = await tx.variante.updateMany({
          where: { id: item.varianteId, stock: { gte: item.cantidad } },
          data: { stock: { decrement: item.cantidad } },
        });
        if (r.count === 0) {
          const v = item.variante;
          throw new ErrorPedido(
            `No hay stock suficiente de ${v.producto.nombre} (${v.talla} / ${v.color}). Ajusta tu carrito.`,
          );
        }
      }
      const subtotal = carrito.items.reduce(
        (suma, i) => suma + Number(i.variante.precio) * i.cantidad,
        0,
      );
      const iva = calcularIva(subtotal, ivaPct);
      const envio = Number(tarifa.monto);
      const total = subtotal + iva + envio;

      
      const orden = await tx.orden.create({
        data: {
          usuarioId: usuario.id,
          estado: "PAGADO",
          subtotal,
          iva,
          envio,
          total,
          clienteSnapshot: { nombre: usuario.nombre, email: usuario.email },
          direccionSnapshot: {
            provincia: direccion.provincia,
            canton: direccion.canton,
            distrito: direccion.distrito,
            detalle: direccion.detalle,
            telefono: direccion.telefono,
          },
          items: {
            create: carrito.items.map((i) => ({
              varianteId: i.varianteId,
              cantidad: i.cantidad,
              precioUnitario: Number(i.variante.precio),
              snapshot: {
                nombre: i.variante.producto.nombre,
                marca: i.variante.producto.marca.nombre,
                talla: i.variante.talla,
                color: i.variante.color,
                sku: i.variante.sku,
                imagen: i.variante.producto.imagenes[0]?.url ?? null,
              },
            })),
          },
          pago: {
            create: { metodo: "simulado", aprobado: true, referencia: `SIM-${Date.now()}` },
          },
        },
      });

    
      await tx.itemCarrito.deleteMany({ where: { carritoId: carrito.id } });

      return orden.id;
    });
  } catch (e) {
    if (e instanceof ErrorPedido) redirect(`/checkout?error=${encodeURIComponent(e.message)}`);
    throw e;
  }

  revalidatePath("/carrito");
  redirect(`/pedidos/${ordenId}`);
}
