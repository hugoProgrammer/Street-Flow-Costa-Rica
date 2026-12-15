"use client";

// Abre el diálogo de impresión del navegador: ahí se elige "Guardar como PDF"
export default function BotonImprimir({ texto = "Exportar PDF" }: { texto?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-borde print:hidden">
      {texto}
    </button>
  );
}
