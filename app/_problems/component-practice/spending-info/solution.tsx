export type Purchase = { day: string; amount: number };

export function SpendingInfo({ purchases }: { purchases: Purchase[] }) {
   if (purchases.length === 0) return <p>No purchases found.</p>;

   const totals: Record<string, number> = {};
   for (const { day, amount } of purchases) totals[day] = (totals[day] ?? 0) + amount;

   return (
      <ul>
         {Object.keys(totals)
            .sort()
            .map((day) => (
               <li key={day}>{`${day}: ${totals[day]} USD`}</li>
            ))}
      </ul>
   );
}
