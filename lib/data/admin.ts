import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";
import { EstadoOrden } from "@/app/generated/prisma/enums";


export const UMBRAL_STOCK_BAJO = 3;

export const ESTADOS = Object.values(EstadoOrden) as EstadoOrden[];


const DESFASE_CR = -6 * 60 * 60 * 1000;

export const inicioDia = (f: string) => new Date(`${f}T00:00:00-06:00`);
export const finDia = (f: string) => new Date(`${f}T23:59:59.999-06:00`);

export const fechaCR = (d: Date) => new Date(d.getTime() + DESFASE_CR).toISOString().slice(0, 10);

export const esFecha = (v?: string): v is string =>
  !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(inicioDia(v).getTime());


export function rangoDesdeUrl(desde?: string, hasta?: string) {
  const hoy = fechaCR(new Date());
  const hace30 = fechaCR(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));
  let d = esFecha(desde) ? desde : hace30;
  let h = esFecha(hasta) ? hasta : hoy;
  if (d > h) [d, h] = [h, d]; 
  return { desde: d, hasta: h };
}


export function diasDelRango(desde: string, hasta: string) {
  const dias: string[] = [];
  const cursor = inicioDia(desde);
  const fin = inicioDia(hasta);
  while (cursor <= fin && dias.length < 366) {
    dias.push(fechaCR(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dias;
}

export async function ventasEnRango(desde: string, hasta: string) {
  const ordenes = await prisma.orden.findMany({
    where: {
      creadaEn: { gte: inicioDia(desde), lte: finDia(hasta) },
      estado: { not: "CANCELADO" },
    },
    select: { creadaEn: true, total: true },
  });

  const porDia = new Map<string, number>();
  let total = 0;
  for (const o of ordenes) {
    const monto = Number(o.total);
    total += monto;
    const dia = fechaCR(o.creadaEn);
    porDia.set(dia, (porDia.get(dia) ?? 0) + monto);
  }

  const serie = diasDelRango(desde, hasta).map((dia) => ({ dia, monto: porDia.get(dia) ?? 0 }));
  return {
    total,
    pedidos: ordenes.length,
    ticketPromedio: ordenes.length ? total / ordenes.length : 0,
    serie,
  };
}



export async function pedidosPorEstado(desde?: string, hasta?: string) {
  const filas = await prisma.orden.groupBy({
    by: ["estado"],
    where:
      desde && hasta ? { creadaEn: { gte: inicioDia(desde), lte: finDia(hasta) } } : {},
    _count: { _all: true },
  });

  const conteo = Object.fromEntries(ESTADOS.map((e) => [e, 0])) as Record<EstadoOrden, number>;
  for (const f of filas) conteo[f.estado] = f._count._all;
  const total = ESTADOS.reduce((suma, e) => suma + conteo[e], 0);
  return { conteo, total };
}



type SnapshotItem = { nombre?: string; marca?: string };

export async function topProductos(desde: string, hasta: string, limite = 5) {
  const items = await prisma.itemOrden.findMany({
    where: {
      orden: {
        creadaEn: { gte: inicioDia(desde), lte: finDia(hasta) },
        estado: { not: "CANCELADO" },
      },
    },
    select: { cantidad: true, precioUnitario: true, snapshot: true },
  });

  const acumulado = new Map<string, { nombre: string; marca: string; unidades: number; total: number }>();
  for (const i of items) {
    const s = i.snapshot as SnapshotItem;
    const nombre = s.nombre ?? "Producto";
    const fila = acumulado.get(nombre) ?? { nombre, marca: s.marca ?? "", unidades: 0, total: 0 };
    fila.unidades += i.cantidad;
    fila.total += Number(i.precioUnitario) * i.cantidad;
    acumulado.set(nombre, fila);
  }
  return [...acumulado.values()].sort((a, b) => b.unidades - a.unidades).slice(0, limite);
}



export async function clientesNuevosPorMes(anio: number) {
  const clientes = await prisma.usuario.findMany({
    where: {
      rol: "CLIENTE",
      creadoEn: { gte: new Date(`${anio}-01-01T00:00:00-06:00`), lt: new Date(`${anio + 1}-01-01T00:00:00-06:00`) },
    },
    select: { creadoEn: true },
  });

  const meses = Array.from({ length: 12 }, () => 0);
  for (const c of clientes) meses[Number(fechaCR(c.creadoEn).slice(5, 7)) - 1] += 1;

  const primero = await prisma.usuario.findFirst({
    where: { rol: "CLIENTE" },
    orderBy: { creadoEn: "asc" },
    select: { creadoEn: true },
  });
  const actual = Number(fechaCR(new Date()).slice(0, 4));
  const desde = primero ? Number(fechaCR(primero.creadoEn).slice(0, 4)) : actual;
  const anios = Array.from({ length: actual - desde + 1 }, (_, i) => actual - i);

  return { meses, total: meses.reduce((a, b) => a + b, 0), anios };
}


export async function resumenInventario() {
  const [productos, variantes, unidades, bajo, agotadas] = await Promise.all([
    prisma.producto.count(),
    prisma.variante.count(),
    prisma.variante.aggregate({ _sum: { stock: true } }),
    prisma.variante.count({ where: { stock: { gt: 0, lte: UMBRAL_STOCK_BAJO } } }),
    prisma.variante.count({ where: { stock: 0 } }),
  ]);
  return { productos, variantes, unidades: unidades._sum.stock ?? 0, bajo, agotadas };
}

export async function alertasStock(limite = 5) {
  const variantes = await prisma.variante.findMany({
    where: { stock: { lte: UMBRAL_STOCK_BAJO } },
    orderBy: [{ stock: "asc" }, { id: "asc" }],
    take: limite,
    include: { producto: { include: { marca: true } } },
  });
  return variantes.map((v) => ({
    id: v.id,
    producto: v.producto.nombre,
    marca: v.producto.marca.nombre,
    talla: v.talla,
    color: v.color,
    stock: v.stock,
  }));
}

export type FiltroExistencias = { q?: string; estado?: string };

export async function listarExistencias({ q, estado }: FiltroExistencias) {
  const donde: Prisma.VarianteWhereInput = {
    ...(q
      ? {
          OR: [
            { sku: { contains: q, mode: "insensitive" } },
            { producto: { nombre: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(estado === "AGOTADO" ? { stock: 0 } : {}),
    ...(estado === "BAJO" ? { stock: { gt: 0, lte: UMBRAL_STOCK_BAJO } } : {}),
    ...(estado === "DISPONIBLE" ? { stock: { gt: UMBRAL_STOCK_BAJO } } : {}),
  };

  const variantes = await prisma.variante.findMany({
    where: donde,
    orderBy: [{ producto: { nombre: "asc" } }, { talla: "asc" }, { color: "asc" }],
    include: { producto: { include: { marca: true, categoria: true } } },
  });

  return variantes.map((v) => ({
    id: v.id,
    sku: v.sku,
    producto: v.producto.nombre,
    marca: v.producto.marca.nombre,
    categoria: v.producto.categoria.nombre,
    talla: v.talla,
    color: v.color,
    precio: Number(v.precio),
    stock: v.stock,
  }));
}

export async function movimientosRecientes(limite = 10) {
  const movimientos = await prisma.movimientoInventario.findMany({
    orderBy: { creadoEn: "desc" },
    take: limite,
    include: {
      usuario: { select: { nombre: true } },
      variante: { include: { producto: { select: { nombre: true } } } },
    },
  });
  return movimientos.map((m) => ({
    id: m.id,
    fecha: m.creadoEn,
    producto: m.variante.producto.nombre,
    sku: m.variante.sku,
    talla: m.variante.talla,
    color: m.variante.color,
    tipo: m.tipo,
    cantidad: m.cantidad,
    stockFinal: m.stockFinal,
    motivo: m.motivo,
    responsable: m.usuario?.nombre ?? "—",
  }));
}

export async function resumenPanel() {
  const hoy = fechaCR(new Date());
  const inicioMes = `${hoy.slice(0, 8)}01`;

  const [ventasMes, pedidos, productos, stockCritico, porEstado, recientes] = await Promise.all([
    ventasEnRango(inicioMes, hoy),
    prisma.orden.count(),
    prisma.producto.count(),
    prisma.variante.count({ where: { stock: { lte: UMBRAL_STOCK_BAJO } } }),
    pedidosPorEstado(),
    prisma.orden.findMany({
      orderBy: { creadaEn: "desc" },
      take: 5,
      select: { id: true, creadaEn: true, total: true, estado: true, clienteSnapshot: true },
    }),
  ]);

  return { ventasMes, pedidos, productos, stockCritico, porEstado, recientes };
}
