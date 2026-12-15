import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
    adapter: new PrismaPg({
        connectionString: process.env["DATABASE_URL"]
    }),
});

const PROVINCIAS = [
  ["San José", 2500],
  ["Alajuela", 3000],
  ["Cartago", 3000],
  ["Heredia", 3000],
  ["Guanacaste", 4500],
  ["Puntarenas", 4500],
  ["Limón", 4500],
] as const;

const productosData = [
  {
    codigo: "CAM-LOGO", slug: "camiseta-logo-clasico", nombre: "Camiseta Logo Clásico",
    descripcion: "Camiseta de algodón con el logo de Street Flow en el pecho.",
    categoria: "Camisetas", marca: "Street Flow", precio: 12500, enDrop: false,
    tallas: ["S", "M", "L", "XL"], colores: ["Negro", "Blanco"],
    atributos: { corte: "regular", material: "algodón 100%", disciplina: "street" },
  },
  {
    codigo: "CAM-CONC", slug: "camiseta-concrete-tee", nombre: "Camiseta Concrete Tee",
    descripcion: "Camiseta gráfica inspirada en los spots de concreto.",
    categoria: "Camisetas", marca: "Concrete", precio: 14500, enDrop: true,
    tallas: ["M", "L", "XL"], colores: ["Gris", "Verde"],
    atributos: { corte: "boxy", material: "algodón pesado", disciplina: "skate" },
  },
  {
    codigo: "HOO-MID", slug: "hoodie-midnight", nombre: "Hoodie Midnight",
    descripcion: "Hoodie oversize con capucha doble y bolsillo canguro.",
    categoria: "Hoodies", marca: "Street Flow", precio: 28500, enDrop: true,
    tallas: ["S", "M", "L", "XL"], colores: ["Negro", "Gris"],
    atributos: { corte: "oversize", material: "algodón y poliéster", disciplina: "street" },
  },
  {
    codigo: "HOO-PURA", slug: "hoodie-pura-vida", nombre: "Hoodie Pura Vida",
    descripcion: "Hoodie suave con bordado frontal y puños reforzados.",
    categoria: "Hoodies", marca: "Pura Vida Skate", precio: 31000, enDrop: false,
    tallas: ["M", "L", "XL"], colores: ["Verde", "Beige"],
    atributos: { corte: "regular", material: "felpa de algodón", disciplina: "street" },
  },
  {
    codigo: "PAN-BAGGY", slug: "pantalon-baggy-skate", nombre: "Pantalón Baggy Skate",
    descripcion: "Pantalón holgado de denim reforzado en rodillas.",
    categoria: "Pantalones", marca: "Concrete", precio: 34900, enDrop: false,
    tallas: ["28", "30", "32", "34"], colores: ["Negro", "Azul"],
    atributos: { corte: "baggy", material: "denim reforzado", disciplina: "skate" },
  },
  {
    codigo: "PAN-CARGO", slug: "pantalon-cargo-street", nombre: "Pantalón Cargo Street",
    descripcion: "Cargo con bolsillos laterales amplios y ajuste en tobillo.",
    categoria: "Pantalones", marca: "Street Flow", precio: 32500, enDrop: false,
    tallas: ["30", "32", "34"], colores: ["Beige", "Negro"],
    atributos: { corte: "cargo", material: "gabardina", disciplina: "street" },
  },
  {
    codigo: "GOR-SNAP", slug: "gorra-snapback-sf", nombre: "Gorra Snapback SF",
    descripcion: "Gorra snapback con visera plana y logo bordado.",
    categoria: "Gorras", marca: "Street Flow", precio: 9500, enDrop: false,
    tallas: ["Única"], colores: ["Negro", "Blanco"],
    atributos: { corte: "snapback", material: "poliéster", disciplina: "street" },
  },
  {
    codigo: "GOR-FIVE", slug: "gorra-five-panel", nombre: "Gorra Five Panel",
    descripcion: "Five panel ligera, ideal para sesiones de skate.",
    categoria: "Gorras", marca: "Pura Vida Skate", precio: 10500, enDrop: true,
    tallas: ["Única"], colores: ["Verde", "Gris"],
    atributos: { corte: "five panel", material: "nylon", disciplina: "skate" },
  },
];

async function main() {
  await prisma.itemOrden.deleteMany();
  await prisma.pago.deleteMany();
  await prisma.orden.deleteMany();
  await prisma.itemCarrito.deleteMany();
  await prisma.carrito.deleteMany();
  await prisma.variante.deleteMany();
  await prisma.imagenProducto.deleteMany();
  await prisma.producto.deleteMany();
  await prisma.drop.deleteMany();
  await prisma.marca.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.direccion.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.tarifaEnvio.deleteMany();
  await prisma.parametro.deleteMany();


  await prisma.tarifaEnvio.createMany({
    data: PROVINCIAS.map(([provincia, monto]) => ({ provincia, monto })),
  });
  await prisma.parametro.create({ data: { clave: "IVA", valor: "13" } });


  const admin = await prisma.usuario.create({
    data: {
      nombre: "Admin Street Flow",
      email: "admin@streetflow.cr",
      passwordHash: await bcrypt.hash("Admin123!", 10),
      rol: "ADMIN",
    },
  });
  const cliente = await prisma.usuario.create({
    data: {
      nombre: "Cliente de Prueba",
      email: "cliente@streetflow.cr",
      passwordHash: await bcrypt.hash("Cliente123!", 10),
      rol: "CLIENTE",
      direcciones: {
        create: {
          provincia: "San José",
          canton: "Escazú",
          distrito: "San Rafael",
          detalle: "Casa 12, frente al parque",
          telefono: "8888-8888",
        },
      },
    },
  });

 
  const categorias: Record<string, { id: number }> = {};
  for (const nombre of ["Camisetas", "Hoodies", "Pantalones", "Gorras"]) {
    categorias[nombre] = await prisma.categoria.create({
      data: { nombre, slug: nombre.toLowerCase() },
    });
  }
  const marcas: Record<string, { id: number }> = {};
  for (const nombre of ["Street Flow", "Concrete", "Pura Vida Skate"]) {
    marcas[nombre] = await prisma.marca.create({ data: { nombre } });
  }
  const ahora = new Date();
  const drop = await prisma.drop.create({
    data: {
      nombre: "Drop Noviembre",
      inicio: new Date(ahora.getTime() - 24 * 60 * 60 * 1000),
      fin: new Date(ahora.getTime() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  
  let contador = 0;
  for (const p of productosData) {
    await prisma.producto.create({
      data: {
        slug: p.slug,
        nombre: p.nombre,
        descripcion: p.descripcion,
        atributos: p.atributos,
        publicado: true,
        categoria: { connect: { id: categorias[p.categoria].id } },
        marca: { connect: { id: marcas[p.marca].id } },
        drop: p.enDrop ? { connect: { id: drop.id } } : undefined,
        imagenes: {
          create: [
            { url: `/productos/${p.slug}-1.jpg`, orden: 0 },
            { url: `/productos/${p.slug}-2.jpg`, orden: 1 },
          ],
        },
        variantes: {
          create: p.tallas.flatMap((talla) =>
            p.colores.map((color) => {
              contador++;
              return {
                sku: `${p.codigo}-${color.slice(0, 3).toUpperCase()}-${talla}`,
                talla,
                color,
                precio: p.precio,
                stock: (contador * 3) % 9, // algunos quedan en 0 para probar "agotado"
              };
            })
          ),
        },
      },
    });
  }

  console.log("Seed completado:", { admin: admin.email, cliente: cliente.email });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
