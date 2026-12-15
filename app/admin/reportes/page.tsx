import Link from "next/link";
import { requerirAdmin } from "@/lib/auth";
import { colone } from "@/lib/formato";
import {
  ESTADOS,
  alertasStock,
  UMBRAL_STOCK_BAJO,
  clientesNuevosPorMes,
  fechaCR,
  pedidosPorEstado,
  rangoDesdeUrl,
  topProductos,
  ventasEnRango,
} from "@/lib/data/admin";
import TarjetaKpi from "@/components/admin/TarjetaKpi";
import GraficoBarras from "@/components/admin/GraficoBarras";
import Dona from "@/components/admin/Dona";
import BotonImprimir from "@/components/admin/BotonImprimir";
import { COLOR_ESTADO } from "@/components/admin/ColoresEstado";
type Props = { searchParams: Promise<{ desde?: string; hasta?: string; anio?: string }> };

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export default async function ReportesPage({ searchParams }: Props) {
  await requerirAdmin();
  const sp = await searchParams;

  const { desde, hasta } = rangoDesdeUrl(sp.desde, sp.hasta);
  const anioActual = Number(fechaCR(new Date()).slice(0, 4));
  const anioPedido = Number(sp.anio);
  const anio = Number.isInteger(anioPedido) && anioPedido >= 2000 && anioPedido <= anioActual ? anioPedido : anioActual;

  const [ventas, estados, top, clientes, stockBajo] = await Promise.all([
    ventasEnRango(desde, hasta),
    pedidosPorEstado(desde, hasta),
    topProductos(desde, hasta, 5),
    clientesNuevosPorMes(anio),
    alertasStock(50),
  ]);

  return (
    <main className="space-y-6 p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiqueta text-rojo">■ Análisis y métricas</p>
          <h1 className="titulo mt-1 text-4xl">Reportes y estadísticas</h1>
          <p className="mt-1 text-sm text-gris">Del {desde} al {hasta}</p>
        </div>
        <BotonImprimir texto="Exportar PDF" />
      </header>

      <form className="tarjeta flex flex-wrap items-end gap-4 p-4 print:hidden">
        <label className="text-sm">
          <span className="etiqueta mb-1 block text-gris">Fecha inicial</span>
          <input type="date" name="desde" defaultValue={desde} className="campo" />
        </label>
        <label className="text-sm">
          <span className="etiqueta mb-1 block text-gris">Fecha final</span>
          <input type="date" name="hasta" defaultValue={hasta} className="campo" />
        </label>
        <label className="text-sm">
          <span className="etiqueta mb-1 block text-gris">Año (clientes)</span>
          <select name="anio" defaultValue={anio} className="campo">
            {clientes.anios.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <button className="btn-carbon">Aplicar filtros</button>
        <Link href="/admin/reportes" className="etiqueta py-3 text-gris hover:text-rojo">Restablecer</Link>
      </form>

      {/* HUR01: ventas por rango de fechas */}
      <section className="tarjeta p-6">
        <p className="etiqueta text-gris">Reporte primario</p>
        <h2 className="titulo text-xl">Ventas e ingresos</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TarjetaKpi titulo="Ventas totales" valor={colone(ventas.total)} />
          <TarjetaKpi titulo="Ticket promedio" valor={colone(Math.round(ventas.ticketPromedio))} />
          <TarjetaKpi titulo="Pedidos" valor={ventas.pedidos} detalle="Sin contar cancelados" />
        </div>
        <div className="mt-6">
          <p className="etiqueta mb-2 text-gris">Facturación diaria</p>
          <GraficoBarras datos={ventas.serie.map((p) => ({ etiqueta: p.dia.slice(5), valor: p.monto }))} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="tarjeta p-6 lg:col-span-2">
          <p className="etiqueta text-gris">Rendimiento</p>
          <h2 className="titulo mb-4 text-xl">Top 5 productos más vendidos</h2>
          {top.length === 0 ? (
            <p className="text-sm text-gris">Sin ventas en este período.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-humo">
                  {["#", "Producto", "Unidades", "Total"].map((h) => (
                    <th key={h} className="etiqueta p-3 text-gris">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {top.map((p, i) => (
                  <tr key={p.nombre} className="border-b border-borde">
                    <td className="p-3 font-titulo font-bold text-rojo">{String(i + 1).padStart(2, "0")}</td>
                    <td className="p-3">
                      <span className="font-semibold">{p.nombre}</span>
                      <span className="block text-xs text-gris">{p.marca}</span>
                    </td>
                    <td className="p-3">{p.unidades}</td>
                    <td className="p-3">{colone(p.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="tarjeta p-6">
          <p className="etiqueta text-gris">Logística</p>
          <h2 className="titulo mb-5 text-xl">Pedidos por estado</h2>
          <Dona
            etiqueta="Pedidos"
            segmentos={ESTADOS.map((e) => ({ nombre: e, valor: estados.conteo[e], color: COLOR_ESTADO[e] }))}
          />
        </div>
      </section>

      <section className="tarjeta p-6">
        <p className="etiqueta text-gris">Base de usuarios</p>
        <h2 className="titulo text-xl">Clientes nuevos por mes — {anio}</h2>
        <p className="mb-4 text-sm text-gris">{clientes.total} clientes registrados en el año.</p>
        <GraficoBarras
          formato="numero"
          datos={clientes.meses.map((n, i) => ({ etiqueta: MESES[i], valor: n }))}
        />
      </section>
    </main>
  );
}
