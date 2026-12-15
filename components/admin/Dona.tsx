type Segmento = { nombre: string; valor: number; color: string };

// Gráfico de dona con conic-gradient (CSS puro)
export default function Dona({ segmentos, etiqueta }: { segmentos: Segmento[]; etiqueta: string }) {
  const total = segmentos.reduce((s, x) => s + x.valor, 0);

  let acumulado = 0;
  const tramos = segmentos
    .filter((s) => s.valor > 0)
    .map((s) => {
      const inicio = (acumulado / total) * 100;
      acumulado += s.valor;
      const fin = (acumulado / total) * 100;
      return `${s.color} ${inicio}% ${fin}%`;
    });

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative size-44 rounded-full"
        style={{ background: total > 0 ? `conic-gradient(${tramos.join(", ")})` : "#eeeeee" }}
      >
        <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white">
          <span className="font-titulo text-3xl font-bold">{total}</span>
          <span className="etiqueta text-gris">{etiqueta}</span>
        </div>
      </div>

      <ul className="w-full space-y-2 text-sm">
        {segmentos.map((s) => (
          <li key={s.nombre} className="flex items-center justify-between gap-3 bg-humo px-3 py-2">
            <span className="flex items-center gap-2">
              <span className="size-3" style={{ background: s.color }} />
              {s.nombre}
            </span>
            <span className="font-semibold">
              {s.valor}
              <span className="ml-1 text-xs font-normal text-gris">
                ({total ? Math.round((s.valor / total) * 100) : 0}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
