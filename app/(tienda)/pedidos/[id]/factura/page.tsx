import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requerirUsuario } from "@/lib/auth";
import { colone } from "@/lib/formato";
import BotonImprimir from "@/components/admin/BotonImprimir";

type Props = { params: Promise<{ id: string }> };

type SnapshotItem = { nombre: string; marca: string; talla: string; color: string; sku: string };
type SnapshotCliente = { nombre: string; email: string };
type SnapshotDireccion = {
  provincia: string; canton: string; distrito: string; detalle: string; telefono: string;
};

export default async function FacturaPage({ params }: Props) {
  const { id } = await params;
  const usuario = await requerirUsuario();
  const ordenId = Number(id) || 0;

  // El cliente solo ve sus facturas; el admin puede ver cualquiera
  const orden = await prisma.orden.findFirst({
    where: usuario.rol === "ADMIN" ? { id: ordenId } : { id: ordenId, usuarioId: usuario.id },
    include: { items: true, pago: true },
  });
  if (!orden) notFound();

  const cliente = orden.clienteSnapshot as SnapshotCliente;
  const dir = orden.direccionSnapshot as SnapshotDireccion;
  const numero = `SF-${String(orden.id).padStart(6, "0")}`;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/pedidos/${orden.id}`} className="etiqueta text-gris hover:text-rojo">
          ← Volver al pedido
        </Link>
        <BotonImprimir texto="Guardar PDF" />
      </div>

      <article className="border border-borde bg-white p-8 print:border-0 print:p-0">
        <header className="flex items-start justify-between border-b-2 border-tinta pb-6">
          <div>
            <p className="titulo text-3xl">
              Street <span className="text-rojo">Flow</span>
            </p>
            <p className="mt-1 text-xs text-gris">Skate y ropa urbana · Costa Rica</p>
          </div>
          <div className="text-right">
            <p className="etiqueta text-gris">Comprobante de compra</p>
            <p className="font-titulo text-2xl font-bold">{numero}</p>
            <p className="text-sm text-gris">
              {orden.creadaEn.toLocaleDateString("es-CR", { timeZone: "America/Costa_Rica" })}
            </p>
          </div>
        </header>

        <section className="grid gap-6 py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="etiqueta text-gris">Cliente</p>
            <p className="mt-2 font-semibold">{cliente.nombre}</p>
            <p className="text-gris">{cliente.email}</p>
          </div>
          <div>
            <p className="etiqueta text-gris">Dirección de entrega</p>
            <p className="mt-2 text-gris">
              {dir.detalle}, {dir.distrito}, {dir.canton}, {dir.provincia}
              <br />Tel. {dir.telefono}
            </p>
          </div>
        </section>

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-humo">
              {["Descripción", "SKU", "Cant.", "Precio", "Total"].map((h) => (
                <th key={h} className="etiqueta p-3 text-gris">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orden.items.map((i) => {
              const s = i.snapshot as SnapshotItem;
              const precio = Number(i.precioUnitario);
              return (
                <tr key={i.id} className="border-b border-borde">
                  <td className="p-3">
                    <span className="font-semibold">{s.nombre}</span>
                    <span className="block text-xs text-gris">{s.marca} · {s.talla} / {s.color}</span>
                  </td>
                  <td className="p-3 font-mono text-xs">{s.sku}</td>
                  <td className="p-3">{i.cantidad}</td>
                  <td className="p-3">{colone(precio)}</td>
                  <td className="p-3 font-semibold">{colone(precio * i.cantidad)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <dl className="ml-auto mt-6 w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-gris">Subtotal</dt><dd>{colone(Number(orden.subtotal))}</dd></div>
          <div className="flex justify-between"><dt className="text-gris">IVA</dt><dd>{colone(Number(orden.iva))}</dd></div>
          <div className="flex justify-between"><dt className="text-gris">Envío</dt><dd>{colone(Number(orden.envio))}</dd></div>
          <div className="flex items-end justify-between border-t-2 border-tinta pt-3">
            <dt className="titulo text-lg">Total</dt>
            <dd className="font-titulo text-2xl font-bold text-rojo">{colone(Number(orden.total))}</dd>
          </div>
        </dl>

        <footer className="mt-8 border-t border-borde pt-4 text-xs text-gris">
          {orden.pago && (
            <p>
              Pago {orden.pago.metodo} · {orden.pago.aprobado ? "aprobado" : "rechazado"}
              {orden.pago.referencia && ` · Ref. ${orden.pago.referencia}`}
            </p>
          )}
          <p className="mt-1">Documento generado por Street Flow. Comprobante informativo, no es una factura electrónica de Hacienda.</p>
        </footer>
      </article>
    </main>
  );
}