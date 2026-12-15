export const colone = (monto: number) =>
    new Intl.NumberFormat("es-CR", {
        style: "currency",
        currency: "CRC",
        maximumFractionDigits: 0,
    }).format(monto)

