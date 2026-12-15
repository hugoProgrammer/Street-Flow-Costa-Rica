import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requerirUsuario } from "@/lib/auth";
import { colone } from "@/lib/formato";
import EstadoPedido from "@/components/EstadoPedido";

export default async function PedidosPage() {
  const usuario = await requerirUsuario();

  const ordenes = await prisma.orden.findMany({
    where: { usuarioId: usuario.id },
    orderBy: { creadaEn: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <p className="etiqueta text-rojo">Street Flow // Mi cuenta</p>
      <h1 className="titulo mt-2 text-5xl">Mis pedidos</h1>

      {ordenes.length === 0 ? (
        <div className="tarjeta mt-8 p-10 text-center">
          <p className="titulo text-2xl">Todavía no has hecho ninguna compra</p>
          <Link href="/productos" className="btn-rojo mt-6">Ver productos</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {ordenes.map((o) => (
            <li key={o.id}>
              <Link
                href={`/pedidos/${o.id}`}
                className="tarjeta flex items-center justify-between gap-4 p-5 transition hover:border-tinta"
              >
                <div>
                  <p className="titulo text-xl">Pedido #{o.id}</p>
                  <p className="mt-1 text-sm text-gris">
                    {o.creadaEn.toLocaleDateString("es-CR")} · {o._count.items} artículo(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-titulo text-xl font-bold">{colone(Number(o.total))}</p>
                  <div className="mt-1"><EstadoPedido estado={o.estado} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
