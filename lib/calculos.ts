export function calcularIva(subtotal: number, ivaPct: number) {
  return Math.round(subtotal * ivaPct) / 100;
}
