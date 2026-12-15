"use client";

import { useState } from "react";
import { registrarMovimiento } from "@/actions/admin";

type Opcion = { id: number; etiqueta: string };

export default function ModalMovimiento({ variantes }: { variantes: Opcion[] }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className="btn-rojo">
        + Registrar movimiento
      </button>

      {abierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form action={registrarMovimiento} className="tarjeta w-full max-w-md space-y-4 p-6">
            <h2 className="titulo text-xl">Registrar movimiento</h2>

            <label className="block text-sm">
              <span className="etiqueta mb-1 block text-gris">Producto / variante</span>
              <select name="varianteId" required className="campo w-full">
                {variantes.map((v) => (
                  <option key={v.id} value={v.id}>{v.etiqueta}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="etiqueta mb-1 block text-gris">Tipo</span>
              <select name="tipo" required className="campo w-full">
                <option value="ENTRADA">Entrada (suma)</option>
                <option value="MERMA">Merma (resta)</option>
                <option value="DEVOLUCION">Devolución (suma)</option>
                <option value="AJUSTE">Ajuste (+ o −)</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="etiqueta mb-1 block text-gris">Cantidad</span>
              <input name="cantidad" type="number" required className="campo w-full" placeholder="Ej: 10" />
              <span className="mt-1 block text-xs text-gris">En ajuste, usa negativo para restar.</span>
            </label>

            <label className="block text-sm">
              <span className="etiqueta mb-1 block text-gris">Motivo</span>
              <input name="motivo" type="text" required minLength={3} maxLength={200} className="campo w-full" />
            </label>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setAbierto(false)} className="btn-borde">Cancelar</button>
              <button type="submit" className="btn-rojo">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}