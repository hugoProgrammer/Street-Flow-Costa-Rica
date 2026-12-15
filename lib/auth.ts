import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { leerSesion } from "@/lib/sesion";


export const usuarioActual = cache(async () => {
  const sesion = await leerSesion();
  if (!sesion) return null;

  const usuario = await prisma.usuario.findUnique({
    where: { id: sesion.usuarioId },
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
  });

  if (!usuario || !usuario.activo) return null;
  return usuario;
});


export async function requerirUsuario() {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");
  return usuario;
}



export async function requerirAdmin() {
  const usuario = await requerirUsuario();
  if (usuario.rol !== "ADMIN") redirect("/productos");
  return usuario;
}