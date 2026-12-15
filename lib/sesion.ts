import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secreto = process.env.SESSION_SECRET;
if (!secreto) throw new Error("Falta SESSION_SECRET en el archivo .env");
const clave = new TextEncoder().encode(secreto);

const NOMBRE_COOKIE = "sf_sesion";
const SIETE_DIAS = 7 * 24 * 60 * 60 * 1000;

export type DatosSesion = { usuarioId: number; rol: "CLIENTE" | "ADMIN" };

export async function crearSesion(datos: DatosSesion) {
  const token = await new SignJWT({ ...datos })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(clave);

  (await cookies()).set(NOMBRE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + SIETE_DIAS),
  });
}

export async function leerSesion(): Promise<DatosSesion | null> {
  const token = (await cookies()).get(NOMBRE_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave, { algorithms: ["HS256"] });
    return {
      usuarioId: Number(payload.usuarioId),
      rol: payload.rol as DatosSesion["rol"],
    };
  } catch {
    return null; 
  }
}

export async function eliminarSesion() {
  (await cookies()).delete(NOMBRE_COOKIE);
}