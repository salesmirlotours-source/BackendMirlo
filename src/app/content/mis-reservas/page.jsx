// app/mis-reservas/page.js
// Este archivo simplemente exporta el componente MisReservasPage

import MisReservasPage from "@/app/components/Tours/misreservaspage";


export const metadata = {
  title: "Mis Reservas | Mirlo Tours",
  description: "Gestiona tus reservas y viajes",
};

export default function Page() {
  return <MisReservasPage />;
}