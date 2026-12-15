import Link from "next/link";
import { redirect } from "next/navigation";
import { requerirUsuario } from "@/lib/auth";
import { datosCheckout } from "@/lib/data/checkout";
import { calcularIva } from "@/lib/calculos";
import { colone } from "@/lib/formato";
import { realizarPedido } from "@/actions/pedidos";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const usuario = await requerirUsuario();
  const { carrito, direcciones, tarifas, ivaPct } = await datosCheckout(usuario.id);

  if (carrito.items.length === 0) redirect("/carrito");

  const iva = calcularIva(carrito.total, ivaPct);
  const envioPorProvincia = new Map(tarifas.map((t) => [t.provincia, t.monto]));

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <Link href="/carrito" className="etiqueta text-gris hover:text-rojo">← Volver al carrito</Link>
      <p className="etiqueta mt-6 text-rojo">Street Flow // Checkout</p>
      <h1 className="titulo mt-2 text-5xl">Finalizar compra</h1>

      {error && (
        <p role="alert" className="mt-6 border-l-4 border-rojo bg-red-50 px-4 py-3 text-sm text-rojo">{error}</p>
      )}

      <form action={realizarPedido} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          
          <section className="tarjeta p-6">
            <h2 className="titulo text-2xl">1. Dirección de envío</h2>

            {direcciones.length > 0 ? (
              <div className="mt-5 space-y-3">
                {direcciones.map((d, idx) => (
                  <label key={d.id} className="flex cursor-pointer items-start gap-3 border border-borde p-4 text-sm has-[:checked]:border-rojo">
                    <input type="radio" name="direccionId" value={d.id} defaultChecked={idx === 0} className="mt-1 accent-rojo" />
                    <span>
                      {d.detalle}, {d.distrito}, {d.canton}, {d.provincia} · Tel. {d.telefono}
                      <br />
                      <span className="text-gris">Envío: {colone(envioPorProvincia.get(d.provincia) ?? 0)}</span>
                    </span>
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-3 border border-borde p-4 text-sm has-[:checked]:border-rojo">
                  <input type="radio" name="direccionId" value="nueva" className="accent-rojo" />
                  Usar una dirección nueva (completa los campos de abajo)
                </label>
              </div>
            ) : (
              <input type="hidden" name="direccionId" value="nueva" />
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <select name="provincia" defaultValue="" className="campo">
                <option value="" disabled>Provincia</option>
                {tarifas.map((t) => (
                  <option key={t.provincia} value={t.provincia}>
                    {t.provincia} (envío {colone(t.monto)})
                  </option>
                ))}
              </select>
              <input name="canton" placeholder="Cantón" className="campo" />
              <input name="distrito" placeholder="Distrito" className="campo" />
              <input name="telefono" placeholder="Teléfono" className="campo" />
              <input name="detalle" placeholder="Otras señas" className="campo sm:col-span-2" />
            </div>
          </section>

        
          <section className="tarjeta p-6">
            <h2 className="titulo text-2xl">2. Pago</h2>
            <p className="mt-4 border-l-4 border-carbon bg-humo p-4 text-sm text-gris">
              Pago simulado: al confirmar, el pedido se registra como pagado. No se realiza ningún cobro real.
            </p>
          </section>
        </div>

        
        <aside className="tarjeta h-fit p-6">
          <h2 className="titulo text-2xl">Resumen</h2>
          <ul className="mt-4 divide-y divide-borde text-sm">
            {carrito.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-3">
                <span>
                  {i.cantidad} × {i.nombre}
                  <span className="block text-xs text-gris">{i.talla} / {i.color}</span>
                </span>
                <span className="font-medium">{colone(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-borde pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-gris">Subtotal</dt><dd>{colone(carrito.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-gris">IVA ({ivaPct}%)</dt><dd>{colone(iva)}</dd></div>
            <div className="flex justify-between"><dt className="text-gris">Envío</dt><dd className="text-gris">Según la provincia</dd></div>
          </dl>
          <button className="btn-rojo mt-6 w-full">Confirmar pedido</button>
        </aside>
      </form>
    </main>
  );
}
