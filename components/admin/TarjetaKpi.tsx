import type { ReactNode } from "react";

export default function TarjetaKpi({
  titulo,
  valor,
  detalle,
  alerta = false,
}: {
  titulo: string;
  valor: ReactNode;
  detalle?: ReactNode;
  alerta?: boolean;
}) {
  return (
    <div className={`tarjeta p-5 ${alerta ? "border-t-4 border-t-rojo" : "border-t-4 border-t-carbon"}`}>
      <p className={`etiqueta ${alerta ? "text-rojo" : "text-gris"}`}>{titulo}</p>
      <p className="mt-3 font-titulo text-3xl font-bold tracking-tight">{valor}</p>
      {detalle && <p className="mt-2 text-xs text-gris">{detalle}</p>}
    </div>
  );
}
