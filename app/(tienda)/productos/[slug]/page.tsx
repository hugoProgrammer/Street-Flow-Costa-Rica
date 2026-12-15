import { notFound } from "next/navigation";
import Link from "next/link";
import { obtenerProducto } from "@/lib/data/productos";
import { colone } from "@/lib/formato";
import { agregarAlCarrito } from "@/actions/carrito";
import ImagenProducto from "@/components/ImagenProducto";

type Props = { params: Promise<{ slug: string }> };

export default async function FichaProductoPage({ params }: Props) {
  const { slug } = await params;
  const producto = await obtenerProducto(slug);
  if (!producto) notFound();

  const atributos = (producto.atributos ?? {}) as Record<string, string>;
  const precios = producto.variantes.map((v) => v.precio);
  const precioDesde = precios.length ? Math.min(...precios) : 0;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <p className="etiqueta text-gris">
        <Link href="/productos" className="hover:text-rojo">Catálogo</Link> /{" "}
        <Link href={`/productos?categoria=${producto.categoria.slug}`} className="hover:text-rojo">
          {producto.categoria.nombre}
        </Link>{" "}
        / <span className="text-tinta">{producto.nombre}</span>
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        {/* Imagen */}
        <div className="tarjeta aspect-square bg-humo p-8">
          <ImagenProducto
            src={producto.imagenes[0]?.url ?? null}
            alt={producto.nombre}
            etiqueta={producto.categoria.nombre}
          />
        </div>

        {/* Información */}
        <div>
          <p className="etiqueta text-gris">{producto.marca.nombre}</p>
          <h1 className="titulo mt-2 text-4xl md:text-5xl">{producto.nombre}</h1>
          {producto.drop && (
            <p className="etiqueta mt-3 inline-block bg-rojo px-2.5 py-1 text-white">
              Drop: {producto.drop.nombre}
            </p>
          )}

          <p className="mt-6 font-titulo text-3xl font-bold tracking-tight">
            <span className="mr-2 text-sm font-medium text-gris">Desde</span>
            {colone(precioDesde)}
          </p>

          <p className="mt-6 leading-relaxed text-gris">{producto.descripcion}</p>

          {Object.keys(atributos).length > 0 && (
            <>
              <h2 className="etiqueta mt-8">Características</h2>
              <dl className="mt-3 divide-y divide-borde border-y border-borde text-sm">
                {Object.entries(atributos).map(([clave, valor]) => (
                  <div key={clave} className="flex justify-between py-2">
                    <dt className="capitalize text-gris">{clave}</dt>
                    <dd className="font-medium">{valor}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>

      {/* Variantes */}
      <section className="mt-12">
        <h2 className="titulo text-2xl">Elige tu variante</h2>
        <div className="tarjeta mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-humo">
                {["SKU", "Color", "Talla", "Precio", "Disponibilidad", ""].map((t) => (
                  <th key={t} className="etiqueta p-3 text-gris">{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {producto.variantes.map((v) => (
                <tr key={v.id} className="border-t border-borde">
                  <td className="p-3 text-gris">{v.sku}</td>
                  <td className="p-3">{v.color}</td>
                  <td className="p-3">{v.talla}</td>
                  <td className="p-3 font-titulo font-bold">{colone(v.precio)}</td>
                  <td className={`p-3 text-xs font-semibold ${v.stock > 0 ? "text-stock" : "text-gris"}`}>
                    {v.stock > 0 ? `${v.stock} disponibles` : "Agotado"}
                  </td>
                  <td className="p-3 text-right">
                    {v.stock > 0 ? (
                      <form action={agregarAlCarrito}>
                        <input type="hidden" name="varianteId" value={v.id} />
                        <input type="hidden" name="cantidad" value="1" />
                        <button className="btn-rojo !px-4 !py-2 !text-xs">Agregar</button>
                      </form>
                    ) : (
                      <span className="etiqueta text-gris">Agotado</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
