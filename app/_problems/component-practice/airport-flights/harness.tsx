"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Airport = { id: string; name: string };
type Flight = {
   id: string;
   departureAirportId: string;
   destinationAirportId: string;
   duration: number;
   airline: string;
   departureTime: string;
};
type AirportFlightsProps = { airports: Airport[]; flights: Flight[] };

const AIRPORTS = [
   { id: "jfk", name: "New York JFK" },
   { id: "lhr", name: "London Heathrow" },
   { id: "cdg", name: "Paris Charles de Gaulle" },
];
const FLIGHTS = [
   { id: "f1", departureAirportId: "jfk", destinationAirportId: "lhr", duration: 420, airline: "Skyway", departureTime: "09:30" },
   { id: "f2", departureAirportId: "jfk", destinationAirportId: "lhr", duration: 435, airline: "Northern", departureTime: "18:10" },
   { id: "f3", departureAirportId: "lhr", destinationAirportId: "cdg", duration: 75, airline: "Skyway", departureTime: "12:00" },
   { id: "f4", departureAirportId: "cdg", destinationAirportId: "jfk", duration: 500, airline: "Northern", departureTime: "10:45" },
];

function Demo({ AirportFlights }: { AirportFlights: ComponentType<AirportFlightsProps> }) {
   return (
      <div>
         <AirportFlights airports={AIRPORTS} flights={FLIGHTS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo AirportFlights={exported<ComponentType<AirportFlightsProps>>(userModule, "AirportFlights")} />;
}
