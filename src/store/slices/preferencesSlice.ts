import type { BodyType, FuelType, Priority } from "@/lib/types";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type { BodyType, FuelType, Priority } from "@/lib/types";

export type SeatPreference = 5 | 7 | "any";

export type PreferencesState = {
  step: number;
  budgetMinLakh: number;
  budgetMaxLakh: number;
  bodyType: BodyType | null;
  fuel: FuelType | "any";
  priority: Priority;
  seats: SeatPreference;
  shortlistIds: string[];
};

const initialState: PreferencesState = {
  step: 0,
  budgetMinLakh: 5,
  budgetMaxLakh: 18,
  bodyType: null,
  fuel: "any",
  priority: "safety",
  seats: "any",
  shortlistIds: [],
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<number>) {
      state.step = action.payload;
    },
    nextStep(state) {
      state.step += 1;
    },
    prevStep(state) {
      state.step = Math.max(0, state.step - 1);
    },
    setBudgetRange(
      state,
      action: PayloadAction<{ min: number; max: number }>,
    ) {
      state.budgetMinLakh = action.payload.min;
      state.budgetMaxLakh = action.payload.max;
    },
    setBodyType(state, action: PayloadAction<BodyType | null>) {
      state.bodyType = action.payload;
    },
    setFuel(state, action: PayloadAction<FuelType | "any">) {
      state.fuel = action.payload;
    },
    setPriority(state, action: PayloadAction<Priority>) {
      state.priority = action.payload;
    },
    setSeats(state, action: PayloadAction<SeatPreference>) {
      state.seats = action.payload;
    },
    toggleShortlist(state, action: PayloadAction<string>) {
      const id = action.payload;
      const i = state.shortlistIds.indexOf(id);
      if (i === -1) state.shortlistIds.push(id);
      else state.shortlistIds.splice(i, 1);
    },
    setShortlistIds(state, action: PayloadAction<string[]>) {
      state.shortlistIds = action.payload;
    },
    resetPreferences() {
      return { ...initialState };
    },
  },
});

export const {
  setStep,
  nextStep,
  prevStep,
  setBudgetRange,
  setBodyType,
  setFuel,
  setPriority,
  setSeats,
  toggleShortlist,
  setShortlistIds,
  resetPreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
