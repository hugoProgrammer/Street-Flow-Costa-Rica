import Link from "next/link";
import ImagenProducto from "@/components/ImagenProducto";
import { colone } from "@/lib/formato";

type Producto = {
  slug: string;
  nombre: string;
  marca: string;
  categoria: string;
  imagen: string | null;
  precioDesde: number;
  disponible: boolean;
  enDrop: boolean;
};

export default function TarjetaProducto({ p }: { p: Producto }) {
  return (
    <li className="tarjeta flex flex-col">
      <div className="relative aspect-[3/4] bg-humo p-4">
        <ImagenProducto src={p.imagen} alt={p.nombre} etiqueta={p.categoria} />
        {!p.disponible ? (
          <span className="etiqueta absolute left-2 top-2 bg-carbon px-2.5 py-0.5 text-white">Agotado</span>
        ) : (
          p.enDrop && <span className="etiqueta absolute left-2 top-2 bg-rojo px-2.5 py-0.5 text-white">Drop</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="etiqueta">{p.marca}</span>
          <span className="bg-borde px-1.5 py-0.5 text-[10px] font-semibold">{p.categoria}</span>
        </div>

        <h2 className="font-titulo text-xl font-bold leading-tight">{p.nombre}</h2>

        <p className={`flex items-center gap-1.5 text-xs font-semibold ${p.disponible ? "text-stock" : "text-gris"}`}>
          <span className={`size-2 rounded-full ${p.disponible ? "bg-emerald-600" : "bg-gris"}`} />
          {p.disponible ? "En stock" : "Sin stock"}
        </p>

        <div className="mt-auto flex flex-col gap-3 pt-1">
          <p className="font-titulo text-2xl font-bold tracking-tight">
            <span className="mr-1 text-xs font-medium text-gris">Desde</span>
            {colone(p.precioDesde)}
          </p>
          <Link href={`/productos/${p.slug}`} className="btn-carbon w-full">Ver producto</Link>
        </div>
      </div>
    </li>
  );
}
