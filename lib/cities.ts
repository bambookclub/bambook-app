// City suggestions from Open-Meteo (GeoNames, CC BY 4.0). Asked from our server, so the visitor's IP is not sent.
// The free service is for non-commercial use only: replace or pay before adding ads or subscriptions.
type Place = { name: string; admin1?: string; feature_code?: string; population?: number };

export async function searchCities(country: string, q: string, lang: string) {
  const query = new URLSearchParams({ name: q, countryCode: country, language: lang, count: "20" });
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${query}`, { signal: AbortSignal.timeout(4000), next: { revalidate: 86400 } });
    if (!res.ok) return [];
    const places: Place[] = (await res.json()).results ?? [];
    const seen = new Set<string>();
    return places
      .filter((p) => p.feature_code?.startsWith("PPL")) // towns and villages, not airports or stations
      .map((p) => ({ name: p.name, region: p.admin1 ?? "" }))
      .filter((p) => !seen.has(`${p.name}|${p.region}`) && seen.add(`${p.name}|${p.region}`))
      .slice(0, 8);
  } catch {
    return []; // the city can always be typed by hand
  }
}
