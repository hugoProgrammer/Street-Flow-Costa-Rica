import Link from "next/link";
import { requerirAdmin } from "@/lib/auth";
import { colone } from "@/lib/formato";
import { listarExistencias, resumenInventario, UMBRAL_STOCK_BAJO } from "@/lib/data/admin";
import TarjetaKpi from "@/components/admin/TarjetaKpi";
import ModalMovimiento from "@/components/admin/ModalMovimiento";
import { movimientosRecientes } from "@/lib/data/admin";

type Props = { searchParams: Promise<{ q?: string; estado?: string; error?: string }> };

const FILTROS = [
  { valor: "", texto: "Todos" },
  { valor: "DISPONIBLE", texto: "Disponible" },
  { valor: "BAJO", texto: "Stock bajo" },
  { valor: "AGOTADO", texto: "Agotado" },
];

export default async function InventarioPage({ searchParams }: Props) {
  await requerirAdmin();
  const { q, estado, error } = await searchParams;

  const estadoValido = FILTROS.find((f) => f.valor === estado)?.valor ?? "";
  const busqueda = q?.trim() || undefined;

  const [resumen, filas, movimientos, todas] = await Promise.all([
    resumenInventario(),
    listarExistencias({ q: busqueda, estado: estadoValido  }),
    movimientosRecientes(10),
    listarExistencias({})
  ]);

  const enlace = (valor: string) => {
    const p = new URLSearchParams();
    if (busqueda) p.set("q", busqueda);
    if (valor) p.set("estado", valor);
    const s = p.toString();
    return s ? `/admin/inventario?${s}` : "/admin/inventario";
  };

  return (
    <main className="space-y-6 p-6 lg:p-8">
     <header className="flex flex-wrap items-end justify-between gap-4">
  <div>
    <p className="etiqueta text-rojo">■ Gestión y logística</p>
    <h1 className="titulo mt-1 text-4xl">Control de inventario</h1>
    <p className="mt-2 text-sm text-gris">Existencias por variante (talla y color).</p>
  </div>
  <ModalMovimiento
    variantes={todas.map((v) => ({
      id: v.id,
      etiqueta: `${v.producto} — ${v.talla}/${v.color} (stock ${v.stock})`,
    }))}
  />
</header>

{error && <p className="bg-red-50 p-3 text-sm text-rojo">{error}</p>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaKpi titulo="Total de productos" valor={resumen.productos} detalle={`${resumen.variantes} variantes`} />
        <TarjetaKpi titulo="Unidades disponibles" valor={resumen.unidades} />
        <TarjetaKpi titulo="Stock bajo" valor={resumen.bajo} detalle={`1 a ${UMBRAL_STOCK_BAJO} unidades`} alerta />
        <TarjetaKpi titulo="Productos agotados" valor={resumen.agotadas} alerta />
      </section>

      <div className="tarjeta flex flex-wrap items-center gap-2 p-4">
        {FILTROS.map((f) => (
          <Link
            key={f.valor}
            href={enlace(f.valor)}
            className={`etiqueta px-3 py-2 ${estadoValido === f.valor ? "bg-carbon text-white" : "bg-white text-gris hover:text-tinta"}`}
          >
            {f.texto}
          </Link>
        ))}
        <form className="ml-auto flex gap-2">
          {estadoValido && <input type="hidden" name="estado" value={estadoValido} />}
          <input name="q" defaultValue={busqueda ?? ""} placeholder="Buscar por nombre o SKU" className="campo w-56" />
          <button className="btn-carbon">Buscar</button>
        </form>
      </div>

      <div className="tarjeta overflow-x-auto">
        {filas.length === 0 ? (
          <p className="p-6 text-sm text-gris">No hay variantes con ese filtro.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-humo">
                {["Producto", "SKU", "Talla / color", "Precio", "Existencias", "Estado"].map((h) => (
                  <th key={h} className="etiqueta p-3 text-gris">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((v) => {
                const agotado = v.stock === 0;
                const bajo = !agotado && v.stock <= UMBRAL_STOCK_BAJO;
                return (
                  <tr key={v.id} className={`border-b border-borde ${bajo ? "bg-red-50" : ""}`}>
                    <td className="p-3">
                      <span className="font-semibold">{v.producto}</span>
                      <span className="block text-xs text-gris">{v.marca} · {v.categoria}</span>
                    </td>
                    <td className="p-3 font-mono text-xs">{v.sku}</td>
                    <td className="p-3">{v.talla} / {v.color}</td>
                    <td className="p-3">{colone(v.precio)}</td>
                    <td className={`p-3 font-titulo text-lg font-bold ${agotado || bajo ? "text-rojo" : ""}`}>{v.stock}</td>
                    <td className="p-3">
                      <span className={`etiqueta px-2 py-1 ${agotado ? "bg-carbon text-white" : bajo ? "bg-rojo text-white" : "bg-borde text-tinta"}`}>
                        {agotado ? "Agotado" : bajo ? "Stock bajo" : "Disponible"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <section className="tarjeta overflow-x-auto">
  <h2 className="titulo p-5 text-xl">Historial de movimientos recientes</h2>
  {movimientos.length === 0 ? (
    <p className="px-5 pb-5 text-sm text-gris">Aún no hay movimientos.</p>
  ) : (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="bg-humo">
          {["Fecha", "Producto", "Tipo", "Cantidad", "Stock final", "Motivo", "Responsable"].map((h) => (
            <th key={h} className="etiqueta p-3 text-gris">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {movimientos.map((m) => (
          <tr key={m.id} className="border-b border-borde">
            <td className="p-3 text-gris">{m.fecha.toLocaleString("es-CR", { timeZone: "America/Costa_Rica" })}</td>
            <td className="p-3">
              <span className="font-semibold">{m.producto}</span>
              <span className="block text-xs text-gris">{m.sku} · {m.talla}/{m.color}</span>
            </td>
            <td className="p-3"><span className="etiqueta bg-borde px-2 py-1">{m.tipo}</span></td>
            <td className={`p-3 font-bold ${m.cantidad < 0 ? "text-rojo" : "text-stock"}`}>
              {m.cantidad > 0 ? `+${m.cantidad}` : m.cantidad}
            </td>
            <td className="p-3">{m.stockFinal}</td>
            <td className="p-3">{m.motivo}</td>
            <td className="p-3">{m.responsable}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )}
</section>
    </main>
  );
}
