import Link from "next/link";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";
import TarjetaProducto from "@/components/TarjetaProducto";
import { listarProductos } from "@/lib/data/productos";
import { datosInicio } from "@/lib/data/inicio";
import { usuarioActual } from "@/lib/auth";
import { colone } from "@/lib/formato";


export default async function InicioPage() {
  const [{ categorias, marcas, envioDesde, provincias }, productos, usuario] = await Promise.all([
    datosInicio(),
    listarProductos(),
    usuarioActual(),
  ]);
  const destacados = productos.slice(0, 4);

  return (
    <>
      <Cabecera />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-tinta text-white">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 28px), linear-gradient(120deg, #1a1c1c 35%, #5a1414 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/inicio/hero.jpg)" }}
          />
          <div aria-hidden className="absolute inset-0 bg-black/60" />
          <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-36">
            <p className="etiqueta text-white">■ San José, Costa Rica</p>
            <h1 className="titulo mt-6 text-5xl leading-none md:text-7xl">
              Encuentra tu
              <br />
              <span className="text-white">próximo ride</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              Ropa urbana y cultura skate para la calle, con envío a todo Costa Rica.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/productos" className="btn-rojo">Explorar catálogo →</Link>
              <a
                href="#marcas"
                className="btn-rojo"
              >
                Conoce nuestras marcas
              </a>
            </div>
          </div>
        </section>

        {/* Categorías */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <p className="etiqueta text-rojo">■ Colección</p>
          <h2 className="titulo mt-2 text-4xl md:text-5xl">Categorías principales</h2>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categorias.map((c, i) => (
              <li key={c.id}>
                <Link
                  href={`/productos?categoria=${c.slug}`}
                  className="group relative flex min-h-56 flex-col justify-between overflow-hidden bg-carbon p-6 text-white"
                >
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url(/categorias/${c.slug}.jpg)` }}
                  />
                  <div aria-hidden className="absolute inset-0 bg-black/55" />

                  <div className="relative flex items-start justify-between">
                    <span className="etiqueta text-white/100">{String(i + 1).padStart(2, "0")} // Categoría</span>
                    <span className="etiqueta bg-white/10 px-2 py-1">
                      {c._count.productos} {c._count.productos === 1 ? "modelo" : "modelos"}
                    </span>
                  </div>
                  <div className="relative">
                    <h3 className="titulo text-3xl text-white">{c.nombre}</h3>
                    <p className="etiqueta mt-3 text-white/70 transition group-hover:translate-x-1">Explorar →</p>
                  </div>
                </Link>

              </li>
            ))}
          </ul>
        </section>

        {/* Destacados */}
        <section className="bg-humo">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="etiqueta text-rojo">■ Recién agregados</p>
                <h2 className="titulo mt-2 text-4xl md:text-5xl">Productos destacados</h2>
              </div>
              <Link href="/productos" className="etiqueta text-tinta hover:text-rojo">Ver todo el catálogo →</Link>
            </div>

            {destacados.length === 0 ? (
              <p className="mt-8 text-gris">Pronto habrá productos disponibles.</p>
            ) : (
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {destacados.map((p) => (
                  <TarjetaProducto key={p.id} p={p} />
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Envíos */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="relative overflow-hidden bg-carbon p-8 text-white md:p-12">
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 28px)",
              }}
            />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="etiqueta text-rojo">■ Logística</p>
                <h2 className="titulo mt-2 text-3xl md:text-4xl">
                  Envíos a las {provincias} provincias
                </h2>
                <p className="mt-3 max-w-xl text-white/70">
                  {envioDesde !== null
                    ? `Desde ${colone(envioDesde)}, según la provincia. El costo exacto se calcula en el checkout.`
                    : "El costo exacto se calcula en el checkout."}
                </p>
              </div>
              <Link href="/productos" className="btn-rojo">Armar mi pedido →</Link>
            </div>
          </div>
        </section>

        {/* Marcas */}
        <section id="marcas" className="border-y border-borde bg-white">
          <div className="mx-auto max-w-7xl px-6 py-12">
            <p className="etiqueta text-gris">Marcas disponibles</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {marcas.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/productos?marca=${encodeURIComponent(m.nombre)}`}
                    className="titulo block border border-borde px-4 py-5 text-center text-xl transition hover:border-rojo hover:text-rojo"
                  >
                    {m.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Invitación a registrarse */}
        {!usuario && (
          <section className="mx-auto max-w-7xl px-6 py-16">
            <div className="flex flex-wrap items-center justify-between gap-6 bg-humo p-8 md:p-12">
              <div>
                <p className="etiqueta text-rojo">■ Comunidad</p>
                <h2 className="titulo mt-2 text-3xl md:text-4xl">Únete a Street Flow</h2>
                <p className="mt-3 max-w-xl text-gris">
                  Crea tu cuenta para guardar tu carrito, seguir tus pedidos y descargar tus comprobantes.
                </p>
              </div>
              <div className="flex gap-3">
                <Link href="/registro" className="btn-rojo">Crear cuenta</Link>
                <Link href="/login" className="btn-borde">Iniciar sesión</Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <Pie />
    </>
  );
}
