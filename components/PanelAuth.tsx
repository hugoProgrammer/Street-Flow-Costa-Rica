// Panel oscuro de la izquierda en login y registro
export default function PanelAuth() {
  return (
    <div className="hidden flex-col justify-between bg-carbon p-10 text-white lg:flex">
      <p className="titulo text-2xl">
        Street <span className="text-rojo">Flow</span>
      </p>
      <div>
        <div className="mb-6 h-1 w-12 bg-rojo" />
        <p className="titulo text-5xl leading-[1.05]">
          Tu estilo.
          <br />
          Tu tabla.
          <br />
          <span className="text-rojo">Tu flow.</span>
        </p>
        <p className="mt-6 max-w-sm text-white/70">
          Comunidad de skateboarding en Costa Rica. Sigue tus pedidos y llévate lo nuevo de cada drop.
        </p>
      </div>
      <p className="etiqueta border-t border-white/15 pt-5 text-white/50">Street Flow // Costa Rica</p>
    </div>
  );
}
