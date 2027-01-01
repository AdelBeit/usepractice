---
name: AirportFlights
tier: beginner
topics: useState
order: 210
---
Props `airports`: `{ id, name }[]` and `flights`: `{ id, departureAirportId, destinationAirportId, duration, airline, departureTime }[]`.

- Two selects, `Departure` and `Destination`. An airport chosen in one cannot be chosen in the other.
- Below, list every flight from the chosen departure to the chosen destination (airline, departure time, duration).
