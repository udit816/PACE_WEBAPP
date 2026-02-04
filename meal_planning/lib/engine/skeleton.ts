import { Slot, UserInput } from "../data/types";

const baseSlots: Slot[] = ["BREAKFAST", "MID_MEAL", "LUNCH", "EARLY_DINNER"];

const defaultTimes: Record<Slot, string> = {
  PRE_WORKOUT: "06:00",
  POST_WORKOUT: "08:00",
  BREAKFAST: "09:00",
  MID_MEAL: "11:30",
  LUNCH: "14:00",
  EARLY_DINNER: "17:30",
};

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function fromMinutes(total: number) {
  const normalized = (total + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function addMinutes(time: string, delta: number) {
  return fromMinutes(toMinutes(time) + delta);
}

export function buildDailySkeleton(profile: UserInput) {
  const slots: Slot[] = [];

  if (profile.workout) {
    slots.push("PRE_WORKOUT", "POST_WORKOUT");
  }

  slots.push(...baseSlots);
  return slots;
}

export function buildSlotTimes(profile: UserInput) {
  const times: Record<Slot, string> = { ...defaultTimes };

  if (profile.workout) {
    const workoutTime = profile.workoutTime || defaultTimes.PRE_WORKOUT;
    times.PRE_WORKOUT = addMinutes(workoutTime, -30);
    times.POST_WORKOUT = addMinutes(workoutTime, 60);
    times.BREAKFAST = addMinutes(workoutTime, 120);
    times.MID_MEAL = addMinutes(workoutTime, 240);
    times.LUNCH = addMinutes(workoutTime, 360);
    times.EARLY_DINNER = addMinutes(workoutTime, 540);
  }

  return times;
}

function isTimeInFastingWindow(time: string, start: string, end: string) {
  const t = toMinutes(time);
  const s = toMinutes(start);
  const e = toMinutes(end);

  if (s === e) {
    return false;
  }

  if (s < e) {
    return t >= s && t < e;
  }

  return t >= s || t < e;
}

export function isSlotAllowed(
  slot: Slot,
  times: Record<Slot, string>,
  profile: UserInput
) {
  const time = times[slot];
  if (!time) return false;
  if (!profile.fastingWindow) return true;

  const { start, end } = profile.fastingWindow;
  if (!start || !end) return true;

  return !isTimeInFastingWindow(time, start, end);
}
