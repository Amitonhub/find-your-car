import { CARS } from "@/data/cars";
import { rankCars } from "@/lib/recommend";
import type { RecommendationRequest } from "@/lib/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RecommendationRequest;
    if (
      typeof body.budgetMaxLakh !== "number" ||
      typeof body.budgetMinLakh !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid budget fields" },
        { status: 400 },
      );
    }
    const { ranked, relaxed } = rankCars(body, CARS);
    return NextResponse.json({
      results: ranked.slice(0, 12),
      relaxed,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not compute recommendations" },
      { status: 500 },
    );
  }
}
