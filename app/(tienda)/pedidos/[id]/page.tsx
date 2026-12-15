import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requerirUsuario } from "@/lib/auth";
import { colone } from "@/lib/formato";
import EstadoPedido from "@/components/EstadoPedido";


type Props = { params: Promise<{ id: string }> };

type SnapshotItem = { nombre: string; marca: string; talla: string; color: string; sku: string };
type SnapshotDireccion = {
  provincia: string; canton: string; distrito: string; detalle: string; telefono: string;
};

export default async function PedidoPage({ params }: Props) {
  const { id } = await params;
  const usuario = await requerirUsuario();

  const orden = await prisma.orden.findFirst({
    where: { id: Number(id) || 0, usuarioId: usuario.id },
    include: { items: true, pago: true },
  });
  if (!orden) notFound();

  const direccion = orden.direccionSnapshot as SnapshotDireccion;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <p className="etiqueta text-rojo">Street Flow // Pedido</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="titulo text-5xl">Pedido #{orden.id}</h1>
        <EstadoPedido estado={orden.estado} />
        <Link href={`/pedidos/${orden.id}/factura`} className="btn-borde">Ver factura</Link>
      </div>
      <p className="mt-2 text-sm text-gris">{orden.creadaEn.toLocaleDateString("es-CR")}</p>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
        <section className="tarjeta">
          <h2 className="etiqueta border-b border-borde p-4">Artículos</h2>
          <ul className="divide-y divide-borde">
            {orden.items.map((i) => {
              const s = i.snapshot as SnapshotItem;
              return (
                <li key={i.id} className="flex justify-between gap-4 p-4 text-sm">
                  <div>
                    <p className="font-titulo text-base font-bold">{s.nombre}</p>
                    <p className="text-gris">{s.marca} · {s.talla} / {s.color}</p>
                    <p className="text-gris">{i.cantidad} × {colone(Number(i.precioUnitario))}</p>
                  </div>
                  <p className="font-titulo text-base font-bold">{colone(Number(i.precioUnitario) * i.cantidad)}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="tarjeta p-5">
            <h2 className="etiqueta">Totales</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gris">Subtotal</dt><dd>{colone(Number(orden.subtotal))}</dd></div>
              <div className="flex justify-between"><dt className="text-gris">IVA</dt><dd>{colone(Number(orden.iva))}</dd></div>
              <div className="flex justify-between"><dt className="text-gris">Envío</dt><dd>{colone(Number(orden.envio))}</dd></div>
              <div className="flex items-end justify-between border-t border-borde pt-3">
                <dt className="titulo text-lg">Total</dt>
                <dd className="font-titulo text-2xl font-bold text-rojo">{colone(Number(orden.total))}</dd>
              </div>
            </dl>
          </section>

          <section className="tarjeta p-5 text-sm">
            <h2 className="etiqueta">Enviar a</h2>
            <p className="mt-3 text-gris">
              {direccion.detalle}, {direccion.distrito}, {direccion.canton}, {direccion.provincia}
              <br />Tel. {direccion.telefono}
            </p>
            {orden.pago && (
              <p className="mt-4 border-t border-borde pt-3 text-xs text-gris">
                Pago {orden.pago.metodo} · {orden.pago.aprobado ? "aprobado" : "rechazado"} · Ref. {orden.pago.referencia}
              </p>
            )}
          </section>
        </aside>
      </div>

      <div className="mt-8 flex gap-4">
        <Link href="/pedidos" className="btn-borde">Mis pedidos</Link>
        <Link href="/productos" className="btn-rojo">Seguir comprando</Link>
      </div>
    </main>
  );
}
