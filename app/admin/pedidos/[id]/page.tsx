import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/auth";
import { colone } from "@/lib/formato";
import { cambiarEstadoPedido } from "@/actions/admin";
import EstadoPedido from "@/components/EstadoPedido";


type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

const SIGUIENTES: Record<string, string[]> = {
  RECIBIDO: ["PAGADO", "CANCELADO"],
  PAGADO: ["ENVIADO", "CANCELADO"],
  ENVIADO: ["ENTREGADO"],
  ENTREGADO: [],
  CANCELADO: [],
};

type Item = { nombre: string; marca?: string; talla?: string; color?: string; sku?: string };

export default async function AdminPedidoDetalle({ params, searchParams }: Props) {
  await requerirAdmin();
  const { id } = await params;
  const { error } = await searchParams;

  const ordenId = Number(id);
  if (!Number.isInteger(ordenId) || ordenId <= 0) notFound();

  const orden = await prisma.orden.findUnique({
    where: { id: ordenId },
    include: { items: true, pago: true },
  });
  if (!orden) notFound();

  const cliente = orden.clienteSnapshot as { nombre: string; email: string };
  const dir = orden.direccionSnapshot as {
    provincia: string; canton: string; distrito: string; detalle: string; telefono?: string;
  };
  const siguientes = SIGUIENTES[orden.estado];

  return (
    <main className="space-y-6 p-6 lg:p-8">
      <Link href="/admin/pedidos" className="etiqueta text-gris hover:text-rojo print:hidden">
        ← Volver a pedidos
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiqueta text-rojo">■ Detalle de pedido</p>
          <h1 className="titulo mt-1 text-4xl">Pedido #{orden.id}</h1>
          <p className="mt-1 text-sm text-gris">{orden.creadaEn.toLocaleString("es-CR", { timeZone: "America/Costa_Rica" })}</p>
        </div>
        <div className="flex items-center gap-3">
          <EstadoPedido estado={orden.estado} />
          <Link href={`/pedidos/${orden.id}/factura`} className="btn-borde">Ver factura</Link>
        </div>
      </header>

      {error && <p className="bg-red-50 p-3 text-sm text-rojo">{error}</p>}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="tarjeta p-5">
          <p className="etiqueta text-gris">Información del cliente</p>
          <p className="mt-3 font-semibold">{cliente.nombre}</p>
          <p className="text-sm text-gris">{cliente.email}</p>
          {dir.telefono && <p className="text-sm text-gris">Tel: {dir.telefono}</p>}
        </div>
        <div className="tarjeta p-5">
          <p className="etiqueta text-gris">Destino de entrega</p>
          <p className="mt-3 font-semibold">{dir.provincia}, {dir.canton}, {dir.distrito}</p>
          <p className="text-sm text-gris">{dir.detalle}</p>
        </div>
      </section>

      <section className="tarjeta">
        <p className="etiqueta border-b border-borde p-4 text-gris">Productos en la orden ({orden.items.length})</p>
        <ul>
          {orden.items.map((i) => {
            const s = i.snapshot as Item;
            return (
              <li key={i.id} className="flex items-center justify-between gap-4 border-b border-borde p-4 last:border-0">
                <div>
                  <p className="font-semibold">{s.nombre}</p>
                  <p className="text-sm text-gris">{s.marca} · {s.talla} / {s.color}</p>
                  <p className="etiqueta mt-1 text-gris">Cant: {i.cantidad} · SKU {s.sku}</p>
                </div>
                <p className="font-titulo font-bold">{colone(Number(i.precioUnitario) * i.cantidad)}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="tarjeta space-y-2 p-5 text-sm">
        <p className="etiqueta text-gris">Desglose de facturación</p>
        <div className="flex justify-between"><span>Subtotal</span><span>{colone(Number(orden.subtotal))}</span></div>
        <div className="flex justify-between"><span>Envío</span><span>{colone(Number(orden.envio))}</span></div>
        <div className="flex justify-between"><span>IVA</span><span>{colone(Number(orden.iva))}</span></div>
        <div className="flex justify-between border-t border-borde pt-3 font-titulo text-xl font-bold">
          <span>Total</span><span className="text-rojo">{colone(Number(orden.total))}</span>
        </div>
        {orden.pago && (
          <p className="bg-humo p-3 text-xs text-gris">
            Pago {orden.pago.metodo} · {orden.pago.aprobado ? "aprobado" : "rechazado"}
            {orden.pago.referencia && ` · Ref. ${orden.pago.referencia}`}
          </p>
        )}
      </section>

      <section className="tarjeta p-5 print:hidden">
        <p className="etiqueta text-gris">Actualizar estado del pedido</p>
        {siguientes.length === 0 ? (
          <p className="mt-3 text-sm text-gris">Este pedido está en un estado final y ya no puede cambiar.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3">
            {siguientes.map((e) => (
              <form key={e} action={cambiarEstadoPedido}>
                <input type="hidden" name="ordenId" value={orden.id} />
                <input type="hidden" name="estado" value={e} />
                <button className={e === "CANCELADO" ? "btn-borde text-rojo" : "btn-rojo"}>
                  Marcar como {e}
                </button>
              </form>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
