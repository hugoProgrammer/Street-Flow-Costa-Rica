import Link from "next/link";
import { requerirUsuario } from "@/lib/auth";
import { obtenerCarrito } from "@/lib/data/carrito";
import { colone } from "@/lib/formato";
import { actualizarCantidad, quitarDelCarrito } from "@/actions/carrito";
import ImagenProducto from "@/components/ImagenProducto";

export default async function CarritoPage() {
  const usuario = await requerirUsuario();
  const carrito = await obtenerCarrito(usuario.id);
  const articulos = carrito.items.reduce((suma, i) => suma + i.cantidad, 0);

  if (carrito.items.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-16">
        <p className="etiqueta text-rojo">Street Flow // Checkout</p>
        <h1 className="titulo mt-2 text-5xl">Mi carrito</h1>
        <div className="tarjeta mt-8 p-10 text-center">
          <p className="titulo text-2xl">Tu carrito está vacío</p>
          <p className="mt-2 text-gris">Explora el catálogo y agrega lo que te guste.</p>
          <Link href="/productos" className="btn-rojo mt-6">Ver productos</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <p className="etiqueta text-rojo">Street Flow // Checkout</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="titulo text-5xl">Mi carrito</h1>
        <p className="bg-borde px-3 py-2 text-sm text-gris">
          {articulos} {articulos === 1 ? "artículo" : "artículos"} en tu carrito
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <ul className="space-y-4">
          {carrito.items.map((i) => (
            <li key={i.id} className="tarjeta flex flex-wrap items-center gap-5 p-4">
              <div className="size-24 shrink-0 bg-humo p-2">
                <ImagenProducto src={i.imagen} alt={i.nombre} etiqueta="Sin foto" />
              </div>

              <div className="min-w-48 flex-1">
                <p className="etiqueta text-gris">{i.marca}</p>
                <Link href={`/productos/${i.slug}`} className="titulo mt-1 block text-lg hover:text-rojo">
                  {i.nombre}
                </Link>
                <p className="mt-1 text-sm text-gris">
                  Talla {i.talla} · {i.color} · {colone(i.precio)} c/u
                </p>
                {i.stock <= 3 && (
                  <p className="etiqueta mt-2 text-rojo">Últimas {i.stock} unidades</p>
                )}
              </div>

              <form action={actualizarCantidad} className="flex items-center gap-2">
                <input type="hidden" name="itemId" value={i.id} />
                <input
                  type="number"
                  name="cantidad"
                  defaultValue={i.cantidad}
                  min={0}
                  max={i.stock}
                  aria-label="Cantidad"
                  className="campo !w-16 !px-2 !py-2 text-center"
                />
                <button className="etiqueta text-gris underline hover:text-rojo">Actualizar</button>
              </form>

              <p className="w-28 text-right font-titulo text-xl font-bold">{colone(i.subtotal)}</p>

              <form action={quitarDelCarrito}>
                <input type="hidden" name="itemId" value={i.id} />
                <button className="etiqueta text-gris hover:text-rojo" aria-label="Quitar del carrito">
                  Quitar
                </button>
              </form>
            </li>
          ))}

          <li>
            <Link href="/productos" className="etiqueta text-tinta hover:text-rojo">← Seguir comprando</Link>
          </li>
        </ul>

        {/* Resumen */}
        <aside className="tarjeta h-fit p-6">
          <h2 className="titulo text-2xl">Resumen de compra</h2>
          <dl className="mt-5 space-y-3 border-b border-borde pb-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-gris">Subtotal ({articulos} {articulos === 1 ? "artículo" : "artículos"})</dt>
              <dd className="font-titulo text-lg font-bold">{colone(carrito.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gris">IVA y envío</dt>
              <dd className="text-gris">Se calculan al pagar</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-end justify-between">
            <p className="titulo text-lg">Subtotal</p>
            <p className="font-titulo text-3xl font-bold tracking-tight text-rojo">{colone(carrito.total)}</p>
          </div>

          <Link href="/checkout" className="btn-rojo mt-6 w-full">Continuar con la compra →</Link>
        </aside>
      </div>
    </main>
  );
}
