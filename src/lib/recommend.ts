import type { Car, Priority, RankedCar, RecommendationRequest } from "@/lib/types";

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function normalize(
  values: number[],
  invert = false,
): Map<number, number> {
  if (values.length === 0) return new Map();
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const map = new Map<number, number>();
  for (const v of values) {
    let t = (v - min) / span;
    if (invert) t = 1 - t;
    map.set(v, t);
  }
  return map;
}

const PRIORITY_WEIGHTS: Record<
  Priority,
  { mileage: number; safety: number; price: number; features: number }
> = {
  mileage: { mileage: 0.45, safety: 0.2, price: 0.2, features: 0.15 },
  safety: { mileage: 0.15, safety: 0.45, price: 0.15, features: 0.25 },
  price: { mileage: 0.2, safety: 0.15, price: 0.45, features: 0.2 },
  features: { mileage: 0.15, safety: 0.2, price: 0.15, features: 0.5 },
};

function bodyMatch(
  pref: RecommendationRequest["bodyType"],
  car: Car,
): boolean {
  if (!pref) return true;
  return car.body === pref;
}

function fuelMatch(
  pref: RecommendationRequest["fuel"],
  car: Car,
): boolean {
  if (pref === "any") return true;
  return car.fuel === pref;
}

function seatsMatch(
  pref: RecommendationRequest["seats"],
  car: Car,
): boolean {
  if (pref === "any") return true;
  return car.seats === pref;
}

function explainReasons(
  car: Car,
  w: (typeof PRIORITY_WEIGHTS)[Priority],
  nMile: number,
  nSafe: number,
  nPrice: number,
  nFeat: number,
): string[] {
  const parts: { label: string; contrib: number }[] = [
    { label: "Mileage fit", contrib: w.mileage * nMile },
    { label: "Safety rating", contrib: w.safety * nSafe },
    { label: "Value for money", contrib: w.price * nPrice },
    { label: "Features & kit", contrib: w.features * nFeat },
  ];
  parts.sort((a, b) => b.contrib - a.contrib);
  return parts.slice(0, 2).map((p) => p.label);
}

export function rankCars(
  req: RecommendationRequest,
  pool: Car[],
): { ranked: RankedCar[]; relaxed: boolean } {
  const { budgetMinLakh, budgetMaxLakh } = req;
  const lo = Math.min(budgetMinLakh, budgetMaxLakh);
  const hi = Math.max(budgetMinLakh, budgetMaxLakh);

  const strict = pool.filter(
    (c) => c.priceLakh >= lo && c.priceLakh <= hi,
  );
  let relaxed = false;

  let candidates = strict.filter(
    (c) =>
      bodyMatch(req.bodyType, c) &&
      fuelMatch(req.fuel, c) &&
      seatsMatch(req.seats, c),
  );

  if (candidates.length === 0) {
    relaxed = true;
    candidates = strict;
  }
  if (candidates.length === 0) {
    relaxed = true;
    candidates = pool.filter((c) => c.priceLakh <= hi);
  }

  const mileages = candidates.map((c) =>
    c.fuel === "ev" ? 22 : c.mileageKmpl,
  );
  const safeties = candidates.map((c) => c.safetyStars);
  const prices = candidates.map((c) => c.priceLakh);
  const feats = candidates.map((c) => c.featuresScore);

  const nm = normalize(mileages);
  const ns = normalize(safeties);
  const np = normalize(prices, true);
  const nf = normalize(feats);

  const w = PRIORITY_WEIGHTS[req.priority];

  const ranked: RankedCar[] = candidates.map((car) => {
    const mKey = car.fuel === "ev" ? 22 : car.mileageKmpl;
    const nMile = nm.get(mKey) ?? 0.5;
    const nSafe = ns.get(car.safetyStars) ?? 0.5;
    const nPrice = np.get(car.priceLakh) ?? 0.5;
    const nFeat = nf.get(car.featuresScore) ?? 0.5;

    const base =
      w.mileage * nMile +
      w.safety * nSafe +
      w.price * nPrice +
      w.features * nFeat;

    let mult = 1;
    if (req.bodyType && car.body !== req.bodyType) mult *= 0.88;
    if (req.fuel !== "any" && car.fuel !== req.fuel) mult *= 0.88;
    if (req.seats !== "any" && car.seats !== req.seats) mult *= 0.88;

    const score = clamp(base * mult, 0, 1);
    const reasons = explainReasons(car, w, nMile, nSafe, nPrice, nFeat);
    if (relaxed && strict.length === 0) {
      reasons.push("Expanded beyond strict filters for more choice");
    } else if (relaxed) {
      reasons.push("Loosened body/fuel/seat filters to fill your shortlist");
    }

    return { ...car, score, reasons: [...new Set(reasons)].slice(0, 3) };
  });

  ranked.sort((a, b) => b.score - a.score);

  const labels = tagHighlights(ranked);
  for (const r of ranked) {
    const tag = labels.get(r.id);
    if (tag) r.reasons = [tag, ...r.reasons].slice(0, 3);
  }

  return { ranked, relaxed };
}

function effectiveMileage(car: Car) {
  return car.fuel === "ev" ? 22 : car.mileageKmpl;
}

function tagHighlights(sorted: RankedCar[]): Map<string, string> {
  const map = new Map<string, string>();
  if (sorted.length === 0) return map;

  const topMile = [...sorted].sort(
    (a, b) => effectiveMileage(b) - effectiveMileage(a),
  )[0];
  const topSafe = [...sorted].sort(
    (a, b) => b.safetyStars - a.safetyStars,
  )[0];
  const topValue = [...sorted].sort((a, b) => a.priceLakh - b.priceLakh)[0];

  if (topMile) map.set(topMile.id, "Standout mileage in this set");
  if (topSafe && topSafe.id !== topMile?.id)
    map.set(topSafe.id, "Strong safety pick here");
  if (
    topValue &&
    topValue.id !== topMile?.id &&
    topValue.id !== topSafe?.id
  ) {
    map.set(topValue.id, "Keen pricing in range");
  }
  return map;
}
