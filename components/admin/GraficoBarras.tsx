import { colone } from "@/lib/formato";

type Punto = { etiqueta: string; valor: number };

// Gráfico de barras hecho solo con HTML y CSS (sin librerías)
export default function GraficoBarras({
  datos,
  formato = "colones",
}: {
  datos: Punto[];
  formato?: "colones" | "numero";
}) {
  const maximo = Math.max(...datos.map((d) => d.valor), 0);
  const mostrar = (n: number) => (formato === "colones" ? colone(n) : String(n));
  // Mostrar solo algunas etiquetas si hay muchas barras
  const salto = Math.ceil(datos.length / 8);

  if (maximo === 0) {
    return <p className="bg-humo p-6 text-center text-sm text-gris">Sin datos en este período.</p>;
  }

  return (
    <div>
      <div className="flex h-52 items-end gap-1 bg-humo p-4">
        {datos.map((d, i) => (
          <div
            key={`${d.etiqueta}-${i}`}
            title={`${d.etiqueta}: ${mostrar(d.valor)}`}
            className={`min-w-px flex-1 ${d.valor === maximo ? "bg-rojo" : "bg-carbon"} ${d.valor === 0 ? "opacity-20" : ""}`}
            style={{ height: `${Math.max((d.valor / maximo) * 100, 2)}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1 px-4">
        {datos.map((d, i) => (
          <span key={`${d.etiqueta}-${i}`} className="min-w-px flex-1 overflow-visible whitespace-nowrap text-[10px] text-gris">
            {i % salto === 0 ? d.etiqueta : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
