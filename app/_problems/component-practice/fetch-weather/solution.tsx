import { useQuery } from "@tanstack/react-query";
import { fetchWeather } from "../_lib/mock-api";

export function Weather({ date }: { date: Date }) {
   const { data, error, isPending } = useQuery({
      queryKey: ["weather", date],
      queryFn: () => fetchWeather(date),
   });

   if (isPending) return <p>Loading weather data...</p>;
   if (error) return <p role="alert">{error.message}</p>;

   return (
      <dl>
         <dt>Date</dt>
         <dd>{data.date}</dd>
         <dt>Temperature</dt>
         <dd>{data.tempC}°C</dd>
         <dt>Condition</dt>
         <dd>{data.condition}</dd>
         <dt>Humidity</dt>
         <dd>{data.humidity}%</dd>
         <dt>Wind speed</dt>
         <dd>{data.windKph} km/h</dd>
      </dl>
   );
}
