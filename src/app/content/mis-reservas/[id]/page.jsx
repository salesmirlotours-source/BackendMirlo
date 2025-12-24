// app/mis-reservas/[id]/page.js
// Este archivo muestra el detalle de una reserva específica

import DetalleReservaPage from "@/app/components/Tours/detalleReserva";


export const metadata = {
  title: "Detalle de Reserva | Mirlo Tours",
  description: "Información de tu reserva",
};

export default function Page() {
  return <DetalleReservaPage />;
}