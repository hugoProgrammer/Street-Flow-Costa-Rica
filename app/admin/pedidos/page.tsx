import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requerirAdmin } from "@/lib/auth";
import { colone } from "@/lib/formato";
import { ESTADOS, fechaCR } from "@/lib/data/admin";
import EstadoPedido from "@/components/EstadoPedido";

type Props = { searchParams: Promise<{ estado?: string; numero?: string }> };

export default async function AdminPedidosPage({ searchParams }: Props) {
  await requerirAdmin();
  const { estado, numero } = await searchParams;

  const estadoValido = ESTADOS.find((e) => e === estado);
  const numeroId = Number(numero);

  const ordenes = await prisma.orden.findMany({
    where: {
      ...(estadoValido ? { estado: estadoValido } : {}),
      ...(Number.isInteger(numeroId) && numeroId > 0 ? { id: numeroId } : {}),
    },
    orderBy: { creadaEn: "desc" },
    include: { _count: { select: { items: true } } },
  });

  const pestana = (activo: boolean) =>
    `etiqueta px-3 py-2 ${activo ? "bg-carbon text-white" : "bg-white text-gris hover:text-tinta"}`;

  return (
    <main className="space-y-6 p-6 lg:p-8">
      <header>
        <p className="etiqueta text-rojo">■ Operaciones y ventas</p>
        <h1 className="titulo mt-1 text-4xl">Gestión de pedidos</h1>
      </header>

      <div className="tarjeta flex flex-wrap items-center gap-2 p-4">
        <Link href="/admin/pedidos" className={pestana(!estadoValido)}>Todos</Link>
        {ESTADOS.map((e) => (
          <Link key={e} href={`/admin/pedidos?estado=${e}`} className={pestana(estadoValido === e)}>
            {e}
          </Link>
        ))}

        <form className="ml-auto flex gap-2">
          {estadoValido && <input type="hidden" name="estado" value={estadoValido} />}
          <input name="numero" defaultValue={numero ?? ""} placeholder="N.º de pedido" className="campo w-40" />
          <button className="btn-carbon">Buscar</button>
        </form>
      </div>

      <div className="tarjeta overflow-x-auto">
        {ordenes.length === 0 ? (
          <p className="p-6 text-sm text-gris">No hay pedidos con ese filtro.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-humo">
                {["N.º", "Fecha", "Cliente", "Artículos", "Total", "Estado"].map((h) => (
                  <th key={h} className="etiqueta p-3 text-gris">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ordenes.map((o) => {
                const cliente = o.clienteSnapshot as { nombre: string; email?: string };
                return (
                  <tr key={o.id} className="border-b border-borde hover:bg-humo">
                    <td className="p-3 font-semibold">
                      <Link href={`/admin/pedidos/${o.id}`} className="text-rojo hover:underline">#{o.id}</Link>
                    </td>
                    <td className="p-3 text-gris">{fechaCR(o.creadaEn)}</td>
                    <td className="p-3">
                      {cliente.nombre}
                      {cliente.email && <span className="block text-xs text-gris">{cliente.email}</span>}
                    </td>
                    <td className="p-3">{o._count.items}</td>
                    <td className="p-3">{colone(Number(o.total))}</td>
                    <td className="p-3"><EstadoPedido estado={o.estado} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
