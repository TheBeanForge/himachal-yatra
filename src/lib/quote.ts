// The one place prices are worked out. The website shows it and the server saves it, so they always agree.
export type Cab = { id: number; name: string; seats: number; rate: number };
export type Tax = { name: string; type: 'percentage' | 'flat'; value: number; apply_on: string };
export type Season = { name: string; start_date: string; end_date: string; surcharge_pct: number };
export type Rules = { cabs: Cab[]; taxes: Tax[]; seasons: Season[]; advancePct: number };
export type Quote = { days: number; people: number; tripCost: number; cab: Cab | null; cabCost: number; seasonName: string; seasonPct: number; seasonCost: number; taxes: { name: string; amount: number }[]; tax: number; total: number; advance: number };
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const pickCab = (cabs: Cab[], people: number, minSeats = 0) =>
  cabs.filter(c => c.seats >= Math.max(people, minSeats)).sort((a, b) => a.rate - b.rate || a.seats - b.seats)[0] ?? null;

export function quote(rules: Rules, o: { perPerson: number; days: number; people: number; date: string; cabId?: number | null; minSeats?: number }): Quote {
  const chosen = rules.cabs.find(c => c.id === o.cabId && c.seats >= Math.max(o.people, o.minSeats ?? 0));
  const cab = chosen ?? pickCab(rules.cabs, o.people, o.minSeats);
  const tripCost = r2(o.perPerson * o.people), cabCost = r2((cab?.rate ?? 0) * o.days);
  const on = rules.seasons.filter(s => s.start_date <= o.date && s.end_date >= o.date);
  const seasonPct = on.reduce((n, s) => n + s.surcharge_pct, 0);
  const seasonCost = r2((tripCost + cabCost) * seasonPct / 100), sub = tripCost + cabCost + seasonCost;
  // The same tax entered twice is charged once.
  const seen = new Set<string>(), taxes: Quote['taxes'] = [];
  for (const t of rules.taxes) {
    const key = [t.name.trim().toLowerCase(), t.type, t.value, t.apply_on].join('|');
    if (seen.has(key)) continue; seen.add(key);
    const base = t.apply_on === 'vehicle_cost' ? cabCost : t.apply_on === 'package_cost' ? tripCost : sub;
    const amount = t.type === 'percentage' ? r2(base * t.value / 100) : t.value;
    if (amount > 0) taxes.push({ name: t.type === 'percentage' ? `${t.name} ${t.value}%` : t.name, amount });
  }
  const tax = r2(taxes.reduce((n, t) => n + t.amount, 0)), total = r2(sub + tax);
  return { days: o.days, people: o.people, tripCost, cab, cabCost, seasonName: on.map(s => s.name).join(', '), seasonPct, seasonCost, taxes, tax, total, advance: r2(total * rules.advancePct / 100) };
}
