const estilos: Record<string, string> = {
  RECIBIDO: "bg-borde text-tinta",
  PAGADO: "bg-emerald-100 text-stock",
  ENVIADO: "bg-blue-100 text-blue-800",
  ENTREGADO: "bg-carbon text-white",
  CANCELADO: "bg-red-100 text-rojo",
};

export default function EstadoPedido({ estado }: { estado: string }) {
  return (
    <span className={`etiqueta inline-block px-2.5 py-1 ${estilos[estado] ?? "bg-borde"}`}>{estado}</span>
  );
}
