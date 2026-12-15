import Link from "next/link";
import { listarProductos, listarFiltros } from "@/lib/data/productos";
import TarjetaProducto from "@/components/TarjetaProducto";

type Props = { searchParams: Promise<Record<string, string | undefined>> };

const aNumero = (v?: string) => {
  const n = Number(v);
  return v && Number.isFinite(n) ? n : undefined;
};

export default async function CatalogoPage({ searchParams }: Props) {
  const sp = await searchParams;

  const [productos, { categorias, marcas }] = await Promise.all([
    listarProductos({
      categoria: sp.categoria || undefined,
      marca: sp.marca || undefined,
      busqueda: sp.busqueda || undefined,
      min: aNumero(sp.min),
      max: aNumero(sp.max),
    }),
    listarFiltros(),
  ]);

  const opcion = "flex cursor-pointer items-center gap-2 py-1 text-sm";

  return (
    <main>
      <section className="bg-humo">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <p className="etiqueta text-gris">
            Inicio / <span className="text-tinta">Catálogo de productos</span>
          </p>
          <p className="etiqueta mt-5 text-rojo">Street Flow // Colección</p>
          <h1 className="titulo mt-2 text-5xl md:text-6xl">Explora nuestro catálogo</h1>
          <p className="mt-4 max-w-xl text-gris">
            Ropa urbana y equipo para la calle, con envío a todo Costa Rica.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[260px_1fr]">
        {/* Filtros: un formulario GET, el estado vive en la URL */}
        <form className="tarjeta h-fit space-y-6 p-5">
          <div className="flex items-center justify-between">
            <p className="titulo text-xl">Filtros</p>
            <Link href="/productos" className="etiqueta text-gris hover:text-rojo">Limpiar</Link>
          </div>

          <div>
            <label htmlFor="busqueda" className="etiqueta">Buscar</label>
            <input
              id="busqueda"
              name="busqueda"
              defaultValue={sp.busqueda}
              placeholder="Nombre o SKU"
              className="campo mt-2"
            />
          </div>

          <fieldset>
            <legend className="etiqueta mb-1">Categoría</legend>
            <label className={opcion}>
              <input type="radio" name="categoria" value="" defaultChecked={!sp.categoria} className="accent-rojo" />
              Todas
            </label>
            {categorias.map((c) => (
              <label key={c.id} className={opcion}>
                <input type="radio" name="categoria" value={c.slug} defaultChecked={sp.categoria === c.slug} className="accent-rojo" />
                {c.nombre}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend className="etiqueta mb-1">Marca</legend>
            <label className={opcion}>
              <input type="radio" name="marca" value="" defaultChecked={!sp.marca} className="accent-rojo" />
              Todas
            </label>
            {marcas.map((m) => (
              <label key={m.id} className={opcion}>
                <input type="radio" name="marca" value={m.nombre} defaultChecked={sp.marca === m.nombre} className="accent-rojo" />
                {m.nombre}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend className="etiqueta mb-2">Rango de precio (₡)</legend>
            <div className="grid grid-cols-2 gap-2">
              <input name="min" type="number" defaultValue={sp.min} placeholder="Mín." className="campo" />
              <input name="max" type="number" defaultValue={sp.max} placeholder="Máx." className="campo" />
            </div>
          </fieldset>

          <button className="btn-carbon w-full">Aplicar filtros</button>
        </form>

        {/* Resultados */}
        <section>
          <p className="etiqueta mb-6 text-gris">
            {productos.length} {productos.length === 1 ? "producto" : "productos"}
          </p>

          {productos.length === 0 ? (
            <div className="tarjeta p-10 text-center">
              <p className="titulo text-2xl">Sin resultados</p>
              <p className="mt-2 text-gris">No hay productos que coincidan con tu búsqueda.</p>
              <Link href="/productos" className="btn-borde mt-6">Ver todo el catálogo</Link>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {productos.map((p) => (
                <TarjetaProducto key={p.id} p={p} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
