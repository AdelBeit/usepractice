import { useState } from "react";

export type Airport = { id: string; name: string };
export type Flight = {
   id: string;
   departureAirportId: string;
   destinationAirportId: string;
   duration: number;
   airline: string;
   departureTime: string;
};

export function AirportFlights({ airports, flights }: { airports: Airport[]; flights: Flight[] }) {
   const [departureId, setDepartureId] = useState("");
   const [destinationId, setDestinationId] = useState("");

   const matches = flights.filter((flight) => flight.departureAirportId === departureId && flight.destinationAirportId === destinationId);

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Departure
            <select value={departureId} onChange={(event) => setDepartureId(event.target.value)}>
               <option value="">Choose an airport</option>
               {airports.map((airport) => (
                  <option key={airport.id} value={airport.id} disabled={airport.id === destinationId}>
                     {airport.name}
                  </option>
               ))}
            </select>
         </label>
         <label className="grid gap-1">
            Destination
            <select value={destinationId} onChange={(event) => setDestinationId(event.target.value)}>
               <option value="">Choose an airport</option>
               {airports.map((airport) => (
                  <option key={airport.id} value={airport.id} disabled={airport.id === departureId}>
                     {airport.name}
                  </option>
               ))}
            </select>
         </label>
         <ul>
            {matches.map((flight) => (
               <li key={flight.id}>
                  {flight.airline}, departs {flight.departureTime}, {flight.duration} min
               </li>
            ))}
         </ul>
      </div>
   );
}
