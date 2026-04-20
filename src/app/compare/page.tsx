"use client";

import { CompareTable } from "@/components/car-wizard";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CARS } from "@/data/cars";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import Link from "next/link";

export default function ComparePage() {
  const ids = useAppSelector((s) => s.preferences.shortlistIds);
  const cars = CARS.filter((c) => ids.includes(c.id));

  return (
    <div className="mx-auto min-h-[calc(100dvh-4rem)] w-full max-w-[1600px] space-y-8 px-5 py-8 md:space-y-10 md:px-10 md:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Shortlist compare
          </h1>
          <p className="max-w-3xl text-base text-muted-foreground md:text-lg">
            Side-by-side view of cars you saved from recommendations.
          </p>
        </div>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Back to wizard
        </Link>
      </div>

      {cars.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No cars saved yet</CardTitle>
            <CardDescription>
              Run the wizard and tap “Save to shortlist” on a few matches.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/" className={cn(buttonVariants({ size: "default" }))}>
              Start wizard
            </Link>
          </CardContent>
        </Card>
      ) : (
        <CompareTable cars={cars} />
      )}
    </div>
  );
}
