"use client";

import { useEffect, useRef, useState } from "react";

// Muestra la imagen del producto. Si el archivo no existe (todavía no hay fotos
// en /public/productos), muestra un recuadro con el nombre de la categoría.
export default function ImagenProducto({
  src,
  alt,
  etiqueta,
}: {
  src: string | null;
  alt: string;
  etiqueta: string;
}) {
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Si la imagen falló antes de que React estuviera listo, lo detectamos aquí
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFallo(true);
  }, []);

  if (!src || fallo) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-borde/60">
        <span className="etiqueta text-gris">{etiqueta}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      onError={() => setFallo(true)}
      className="h-full w-full object-contain mix-blend-multiply"
    />
  );
}
