export interface Time {
  h: number;
  m: number;
  s: number;
}

/** Hours, minutes and seconds in a time zone (undefined = the visitor's own). */
export function timeIn(timeZone: string | undefined, now: Date): Time {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

/** "2:05 PM" */
export function formatClock(t: Time) {
  const h12 = t.h % 12 || 12;
  return `${h12}:${String(t.m).padStart(2, "0")} ${t.h < 12 ? "AM" : "PM"}`;
}

/** "Rawalpindi is 5h ahead of you", or "" if either time is missing. */
export function timeGap(there: Time | null, here: Time | null, city: string) {
  if (!there || !here) return "";
  let diff = there.h * 60 + there.m - (here.h * 60 + here.m);
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  if (diff === 0) return "Same time zone as you";
  const hrs = Math.abs(diff) / 60;
  const amount = Number.isInteger(hrs) ? `${hrs}h` : `${hrs.toFixed(1)}h`;
  return `${city} is ${amount} ${diff > 0 ? "ahead of" : "behind"} you`;
}
