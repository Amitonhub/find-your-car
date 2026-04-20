export type BodyType = "hatchback" | "sedan" | "suv" | "mpv";

export type FuelType = "petrol" | "diesel" | "cng" | "ev";

export type Priority = "mileage" | "safety" | "price" | "features";

export type Car = {
  id: string;
  make: string;
  model: string;
  variant: string;
  body: BodyType;
  fuel: FuelType;
  priceLakh: number;
  mileageKmpl: number;
  safetyStars: number;
  featuresScore: number;
  seats: 5 | 7;
  reviewBlurb: string;
};

export type RecommendationRequest = {
  budgetMinLakh: number;
  budgetMaxLakh: number;
  bodyType: BodyType | null;
  fuel: FuelType | "any";
  priority: Priority;
  seats: 5 | 7 | "any";
};

export type RankedCar = Car & {
  score: number;
  reasons: string[];
};
