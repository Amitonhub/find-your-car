"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BodyType, Car, FuelType, Priority, RankedCar } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  nextStep,
  prevStep,
  resetPreferences,
  setBodyType,
  setBudgetRange,
  setFuel,
  setPriority,
  setSeats,
  setShortlistIds,
  setStep,
  toggleShortlist,
} from "@/store/slices/preferencesSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { CARS } from "@/data/cars";
import { Loader2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const STEP_COUNT = 5;

const BODIES: { id: BodyType | null; label: string; hint: string }[] = [
  { id: null, label: "Any", hint: "Keep options open" },
  { id: "hatchback", label: "Hatchback", hint: "City-friendly" },
  { id: "sedan", label: "Sedan", hint: "Comfort & boot" },
  { id: "suv", label: "SUV", hint: "Presence & stance" },
  { id: "mpv", label: "MPV", hint: "People mover" },
];

const FUELS: { id: FuelType | "any"; label: string }[] = [
  { id: "any", label: "Any" },
  { id: "petrol", label: "Petrol" },
  { id: "diesel", label: "Diesel" },
  { id: "cng", label: "CNG" },
  { id: "ev", label: "EV" },
];

const PRIORITIES: { id: Priority; label: string; hint: string }[] = [
  { id: "mileage", label: "Mileage", hint: "Lower fuel bills" },
  { id: "safety", label: "Safety", hint: "Ratings & kit" },
  { id: "price", label: "Price value", hint: "Stretch the budget" },
  { id: "features", label: "Features", hint: "Tech & comfort" },
];

const SEATS: { id: "5" | "7" | "any"; label: string }[] = [
  { id: "any", label: "No preference" },
  { id: "5", label: "5 seats" },
  { id: "7", label: "7 seats" },
];

export function formatLakh(n: number) {
  return `₹ ${n.toFixed(1)} L`;
}

export function CarWizard() {
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.preferences);
  const {
    step,
    budgetMinLakh,
    budgetMaxLakh,
    bodyType,
    fuel,
    priority,
    seats,
    shortlistIds,
  } = prefs;

  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<RankedCar[] | null>(null);
  const [relaxed, setRelaxed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fyc-shortlist");
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) dispatch(setShortlistIds(parsed));
      }
    } catch {
      /* ignore */
    }
  }, [dispatch]);

  useEffect(() => {
    localStorage.setItem("fyc-shortlist", JSON.stringify(shortlistIds));
  }, [shortlistIds]);

  const progress = useMemo(() => {
    if (showResults) return 100;
    return Math.round(((step + 1) / STEP_COUNT) * 100);
  }, [showResults, step]);

  const budgetValue = useMemo(
    () => [
      Math.min(budgetMinLakh, budgetMaxLakh),
      Math.max(budgetMinLakh, budgetMaxLakh),
    ],
    [budgetMinLakh, budgetMaxLakh],
  );

  async function runRecommendations() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budgetMinLakh,
          budgetMaxLakh,
          bodyType,
          fuel,
          priority,
          seats,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = (await res.json()) as {
        results: RankedCar[];
        relaxed: boolean;
      };
      setResults(data.results);
      setRelaxed(data.relaxed);
      setShowResults(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Could not load recommendations. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function editWizard() {
    setShowResults(false);
    dispatch(setStep(0));
  }

  function startOver() {
    dispatch(resetPreferences());
    setShowResults(false);
    setResults(null);
    setRelaxed(false);
    setError(null);
  }

  const topCompare = useMemo(() => {
    if (!results?.length) return [];
    return results.slice(0, 3);
  }, [results]);

  const shortlistCars = useMemo(() => {
    const set = new Set(shortlistIds);
    return CARS.filter((c) => set.has(c.id));
  }, [shortlistIds]);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1600px] flex-col gap-10 px-5 py-8 md:gap-12 md:px-10 md:py-12">
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-primary md:text-lg">
          <Sparkles className="size-5 shrink-0 md:size-6" aria-hidden />
          Guided shortlist
        </div>
        <h1 className="max-w-5xl text-4xl font-semibold tracking-tight text-foreground md:text-5xl lg:text-6xl">
          From “what should I buy?” to a confident shortlist
        </h1>
        <p className="max-w-4xl text-lg text-muted-foreground md:text-xl md:leading-relaxed">
          Tell us your budget and priorities. We rank cars with transparent
          reasons—then save picks to compare side by side.
        </p>
        <div className="max-w-3xl space-y-3">
          <div className="flex justify-between text-sm font-medium text-muted-foreground md:text-base">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress
            className="[&_[data-slot=progress-track]]:h-2.5"
            value={progress}
          />
        </div>
      </div>

      {!showResults ? (
        <Card className="border-border/80 shadow-sm md:shadow-md">
          <CardHeader className="gap-2 md:gap-3">
            <CardTitle className="text-2xl font-semibold md:text-3xl">
              Step {step + 1} of {STEP_COUNT}
            </CardTitle>
            <CardDescription className="text-base md:text-lg">
              {step === 0 && "Set an on-road budget band you are comfortable with."}
              {step === 1 && "Pick a body style—or stay open."}
              {step === 2 && "Fuel type filters the list (CNG/EV where applicable)."}
              {step === 3 && "What should we optimize for first?"}
              {step === 4 && "Seating capacity for family trips."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 md:space-y-10">
            {step === 0 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Label className="text-base font-semibold md:text-lg">
                    Budget window
                  </Label>
                  <span className="text-lg font-semibold tabular-nums md:text-xl">
                    {formatLakh(budgetValue[0])} – {formatLakh(budgetValue[1])}
                  </span>
                </div>
                <Slider
                  min={3}
                  max={45}
                  step={1}
                  value={budgetValue}
                  onValueChange={(v) => {
                    const arr = Array.isArray(v) ? [...v] : [v];
                    const a = arr[0] ?? 3;
                    const b = arr[1] ?? 18;
                    dispatch(
                      setBudgetRange({
                        min: Math.min(a, b),
                        max: Math.max(a, b),
                      }),
                    );
                  }}
                />
                <p className="text-sm text-muted-foreground md:text-base">
                  Demo uses ex-showroom-style ₹ lakh; tighten or widen the band anytime.
                </p>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {BODIES.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => dispatch(setBodyType(b.id))}
                    className={cn(
                      "rounded-xl border px-5 py-4 text-left text-base transition-colors md:px-6 md:py-5",
                      bodyType === b.id
                        ? "border-primary bg-accent ring-2 ring-primary/30"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    <div className="text-lg font-semibold md:text-xl">{b.label}</div>
                    <div className="mt-1 text-sm text-muted-foreground md:text-base">
                      {b.hint}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {FUELS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => dispatch(setFuel(f.id))}
                    className={cn(
                      "rounded-xl border px-5 py-4 text-left text-lg font-semibold transition-colors md:py-5",
                      fuel === f.id
                        ? "border-primary bg-accent ring-2 ring-primary/30"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => dispatch(setPriority(p.id))}
                    className={cn(
                      "rounded-xl border px-5 py-4 text-left transition-colors md:px-6 md:py-5",
                      priority === p.id
                        ? "border-primary bg-accent ring-2 ring-primary/30"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    <div className="text-lg font-semibold md:text-xl">{p.label}</div>
                    <div className="mt-1 text-sm text-muted-foreground md:text-base">
                      {p.hint}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {SEATS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      dispatch(
                        setSeats(
                          s.id === "any" ? "any" : s.id === "7" ? 7 : 5,
                        ),
                      )
                    }
                    className={cn(
                      "rounded-xl border px-4 py-4 text-center text-lg font-semibold transition-colors md:py-5",
                      (s.id === "any" && seats === "any") ||
                        (s.id === "5" && seats === 5) ||
                        (s.id === "7" && seats === 7)
                        ? "border-primary bg-accent ring-2 ring-primary/30"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-wrap gap-4 pt-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => dispatch(prevStep())}
              disabled={step === 0 || loading}
            >
              Back
            </Button>
            {step < STEP_COUNT - 1 ? (
              <Button
                type="button"
                size="lg"
                onClick={() => dispatch(nextStep())}
                disabled={loading}
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="gap-2"
                onClick={runRecommendations}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Ranking…
                  </>
                ) : (
                  "Get recommendations"
                )}
              </Button>
            )}
            {error ? (
              <span className="text-base text-destructive">{error}</span>
            ) : null}
          </CardFooter>
        </Card>
      ) : null}

      {showResults && results ? (
        <div className="space-y-10 md:space-y-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Your ranked matches
              </h2>
              <p className="max-w-3xl text-base text-muted-foreground md:text-lg">
                {relaxed
                  ? "We slightly relaxed filters so you still get useful choices."
                  : "Filtered to your inputs, then scored by what matters to you."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="button" size="lg" variant="outline" onClick={editWizard}>
                Edit answers
              </Button>
              <Button type="button" size="lg" variant="secondary" onClick={startOver}>
                Start over
              </Button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-2">
            {results.map((car, idx) => {
              const inList = shortlistIds.includes(car.id);
              return (
                <Card key={car.id} className="border-border/80 shadow-sm">
                  <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="text-sm" variant="secondary">
                          #{idx + 1}
                        </Badge>
                        <CardTitle className="text-xl md:text-2xl">
                          {car.make} {car.model}
                        </CardTitle>
                      </div>
                      <CardDescription className="text-base md:text-lg">
                        {car.variant} · {car.body} · {car.fuel} · {car.seats} seats
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-semibold tabular-nums md:text-2xl">
                        {formatLakh(car.priceLakh)}
                      </div>
                      <Button
                        type="button"
                        className="mt-2"
                        size="default"
                        variant={inList ? "default" : "outline"}
                        onClick={() => dispatch(toggleShortlist(car.id))}
                      >
                        {inList ? "Saved" : "Save to shortlist"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {car.reasons.map((r) => (
                        <Badge key={r} className="text-sm" variant="outline">
                          {r}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-base text-muted-foreground md:text-lg">
                      {car.reviewBlurb}
                    </p>
                    <Separator />
                    <dl className="grid grid-cols-2 gap-4 text-base sm:grid-cols-4">
                      <div>
                        <dt className="text-muted-foreground">Mileage</dt>
                        <dd className="font-semibold tabular-nums">
                          {car.fuel === "ev" ? "EV" : `${car.mileageKmpl} km/l`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Safety</dt>
                        <dd className="font-semibold">{car.safetyStars}★</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Features</dt>
                        <dd className="font-semibold tabular-nums">{car.featuresScore}/100</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Match score</dt>
                        <dd className="font-semibold tabular-nums">
                          {(car.score * 100).toFixed(0)}%
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Tabs className="w-full" defaultValue="top">
            <TabsList className="h-12 w-full flex-wrap gap-2 md:w-auto md:justify-start">
              <TabsTrigger className="text-base" value="top">
                Compare top 3
              </TabsTrigger>
              <TabsTrigger
                className="text-base"
                value="saved"
                disabled={shortlistCars.length < 2}
              >
                Compare shortlist ({shortlistCars.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="top" className="mt-6">
              <CompareTable cars={topCompare} />
            </TabsContent>
            <TabsContent value="saved" className="mt-6">
              {shortlistCars.length >= 2 ? (
                <CompareTable cars={shortlistCars} />
              ) : (
                <p className="text-base text-muted-foreground md:text-lg">
                  Save at least two cars to compare your shortlist.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      ) : null}
    </div>
  );
}

export function CompareTable({ cars }: { cars: Car[] }) {
  if (cars.length === 0) {
    return (
      <p className="text-base text-muted-foreground md:text-lg">
        Nothing to compare yet.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border/80">
      <table className="w-full min-w-[640px] text-base">
        <thead className="bg-muted/50 text-left text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Car</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Mileage</th>
            <th className="px-4 py-3">Safety</th>
            <th className="px-4 py-3">Seats</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => (
            <tr key={car.id} className="border-t">
              <td className="px-4 py-3 font-semibold">
                {car.make} {car.model}
                <div className="mt-0.5 text-sm font-normal text-muted-foreground">
                  {car.variant}
                </div>
              </td>
              <td className="px-4 py-3 tabular-nums">{formatLakh(car.priceLakh)}</td>
              <td className="px-4 py-3">
                {car.fuel === "ev" ? "EV" : `${car.mileageKmpl} km/l`}
              </td>
              <td className="px-4 py-3">{car.safetyStars}★</td>
              <td className="px-4 py-3">{car.seats}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
