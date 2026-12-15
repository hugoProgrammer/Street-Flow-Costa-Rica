import Link from "next/link";
import { requerirAdmin } from "@/lib/auth";
import { resumenPanel, alertasStock, ESTADOS, fechaCR, UMBRAL_STOCK_BAJO } from "@/lib/data/admin";
import { colone } from "@/lib/formato";
import TarjetaKpi from "@/components/admin/TarjetaKpi";
import Dona from "@/components/admin/Dona";
import { COLOR_ESTADO } from "@/components/admin/ColoresEstado";
import EstadoPedido from "@/components/EstadoPedido";

export default async function AdminPage() {
  await requerirAdmin();
  const [resumen, alertas] = await Promise.all([resumenPanel(), alertasStock(5)]);
  const { ventasMes, pedidos, productos, stockCritico, porEstado, recientes } = resumen;
  const porEnviar = porEstado.conteo.PAGADO;

  return (
    <main className="space-y-6 p-6 lg:p-8">
      <header>
        <p className="etiqueta text-rojo">■ Dashboard operativo</p>
        <h1 className="titulo mt-1 text-4xl">Panel administrativo</h1>
        <p className="mt-2 max-w-xl text-sm text-gris">
          Resumen de ventas, pedidos y existencias de Street Flow.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaKpi
          titulo="Ventas del mes"
          valor={colone(ventasMes.total)}
          detalle={`${ventasMes.pedidos} pedidos no cancelados`}
        />
        <TarjetaKpi
          titulo="Pedidos totales"
          valor={pedidos}
          detalle={`${porEnviar} pagados por enviar`}
        />
        <TarjetaKpi titulo="Productos en catálogo" valor={productos} />
        <TarjetaKpi
          titulo="Stock crítico"
          valor={stockCritico}
          detalle={`Variantes con ${UMBRAL_STOCK_BAJO} unidades o menos`}
          alerta
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="tarjeta p-6 lg:col-span-2">
          <div className="flex items-end justify-between">
            <div>
              <p className="etiqueta text-gris">Flujo de despacho</p>
              <h2 className="titulo text-xl">Pedidos recientes</h2>
            </div>
            <Link href="/admin/pedidos" className="etiqueta text-rojo hover:underline">
              Ver todos →
            </Link>
          </div>

          {recientes.length === 0 ? (
            <p className="mt-6 text-sm text-gris">Aún no hay pedidos.</p>
          ) : (
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="bg-humo">
                  {["Orden", "Cliente", "Fecha", "Total", "Estado"].map((h) => (
                    <th key={h} className="etiqueta p-3 text-gris">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recientes.map((o) => {
                  const cliente = o.clienteSnapshot as { nombre: string };
                  return (
                    <tr key={o.id} className="border-b border-borde">
                      <td className="p-3 font-semibold">
                        <Link href={`/admin/pedidos/${o.id}`} className="hover:text-rojo">#{o.id}</Link>
                      </td>
                      <td className="p-3">{cliente.nombre}</td>
                      <td className="p-3 text-gris">{fechaCR(o.creadaEn)}</td>
                      <td className="p-3">{colone(Number(o.total))}</td>
                      <td className="p-3"><EstadoPedido estado={o.estado} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="tarjeta p-6">
          <p className="etiqueta text-gris">Logística</p>
          <h2 className="titulo mb-5 text-xl">Estado de pedidos</h2>
          <Dona
            etiqueta="Pedidos"
            segmentos={ESTADOS.map((e) => ({
              nombre: e,
              valor: porEstado.conteo[e],
              color: COLOR_ESTADO[e],
            }))}
          />
        </div>
      </section>

      <section className="tarjeta p-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="etiqueta text-rojo">Atención inmediata</p>
            <h2 className="titulo text-xl">Alertas de stock</h2>
          </div>
          <Link href="/admin/inventario" className="etiqueta text-rojo hover:underline">
            Gestionar inventario →
          </Link>
        </div>

        {alertas.length === 0 ? (
          <p className="mt-4 text-sm text-gris">Todo el inventario está por encima del umbral.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {alertas.map((a) => (
              <li key={a.id} className="border-l-4 border-rojo bg-humo p-3">
                <p className="etiqueta text-gris">{a.marca}</p>
                <p className="mt-1 text-sm font-semibold">{a.producto}</p>
                <p className="text-xs text-gris">{a.talla} · {a.color}</p>
                <p className="mt-2 font-titulo text-lg font-bold text-rojo">
                  {a.stock === 0 ? "Agotado" : `${a.stock} u.`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
