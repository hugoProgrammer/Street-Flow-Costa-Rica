"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { crearSesion, eliminarSesion } from "@/lib/sesion";
import { esquemaRegistro, esquemaLogin } from "@/lib/validaciones";

export type EstadoForm = { error?: string };

export async function registrar(_estado: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const resultado = esquemaRegistro.safeParse(Object.fromEntries(formData));
  if (!resultado.success) return { error: resultado.error.issues[0].message };
  const { nombre, email, password } = resultado.data;

  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) return { error: "Ya existe una cuenta con ese correo" };

  const usuario = await prisma.usuario.create({
    data: { nombre, email, passwordHash: await bcrypt.hash(password, 10) },
  });

  await crearSesion({ usuarioId: usuario.id, rol: usuario.rol });
  redirect("/productos");
}

export async function iniciarSesion(_estado: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const resultado = esquemaLogin.safeParse(Object.fromEntries(formData));
  if (!resultado.success) return { error: resultado.error.issues[0].message };
  const { email, password } = resultado.data;

  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (
    !usuario ||
    !usuario.activo ||
    !(await bcrypt.compare(password, usuario.passwordHash))
  ) {
    return { error: "Correo o contraseña incorrectos" };
  }

  await crearSesion({ usuarioId: usuario.id, rol: usuario.rol });
  redirect("/productos"); 
}

export async function cerrarSesion() {
  await eliminarSesion();
  redirect("/productos");
}