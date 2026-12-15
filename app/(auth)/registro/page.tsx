"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrar } from "@/actions/auth";
import PanelAuth from "@/components/PanelAuth";

export default function RegistroPage() {
  const [estado, accion, pendiente] = useActionState(registrar, {});

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="tarjeta grid overflow-hidden lg:grid-cols-2">
        <PanelAuth />

        <div className="p-8 md:p-12">
          <div className="grid max-w-xs grid-cols-2 bg-humo p-1 text-center">
            <Link href="/login" className="etiqueta py-2 text-gris hover:text-rojo">Iniciar sesión</Link>
            <span className="etiqueta bg-white py-2 shadow-sm">Crear cuenta</span>
          </div>

          <h1 className="titulo mt-8 text-4xl">Crea tu cuenta</h1>
          <p className="mt-3 text-gris">Compra más rápido y sigue el estado de tus pedidos.</p>

          <form action={accion} className="mt-8 flex flex-col gap-5">
            <div>
              <label htmlFor="nombre" className="etiqueta">Nombre completo</label>
              <input id="nombre" name="nombre" placeholder="Tu nombre" required className="campo mt-2" />
            </div>
            <div>
              <label htmlFor="email" className="etiqueta">Correo electrónico</label>
              <input id="email" name="email" type="email" placeholder="ejemplo@correo.com" required className="campo mt-2" />
            </div>
            <div>
              <label htmlFor="password" className="etiqueta">Contraseña</label>
              <input id="password" name="password" type="password" placeholder="Mínimo 8 caracteres" required className="campo mt-2" />
            </div>
            <div>
              <label htmlFor="confirmar" className="etiqueta">Confirmar contraseña</label>
              <input id="confirmar" name="confirmar" type="password" placeholder="Repite tu contraseña" required className="campo mt-2" />
            </div>

            {estado.error && (
              <p role="alert" className="border-l-4 border-rojo bg-red-50 px-3 py-2 text-sm text-rojo">{estado.error}</p>
            )}

            <button disabled={pendiente} className="btn-rojo w-full">
              {pendiente ? "Creando..." : "Crear cuenta →"}
            </button>
          </form>

          <p className="mt-8 border-t border-borde pt-6 text-center text-sm text-gris">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="etiqueta text-rojo hover:underline">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
