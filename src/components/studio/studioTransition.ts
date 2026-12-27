/**
 * Module-scoped SPA transition state.
 * Resets cleanly on full browser refresh (so the intro replays on refresh),
 * while persisting across client-side navigations between / and /classic
 * (so switching back to the studio skips the intro and preserves direction).
 */

export type PendingArrival =
  | "none"
  | "to-classic"
  | "to-studio-end"
  | "to-studio-wide";

let introSeenInMemory = false;
let pendingArrival: PendingArrival = "none";

export function hasSeenStudioIntro(): boolean {
  return introSeenInMemory;
}

export function markStudioIntroSeen(): void {
  introSeenInMemory = true;
}

export function setPendingArrival(next: PendingArrival): void {
  pendingArrival = next;
}

export function consumePendingArrival(): PendingArrival {
  const val = pendingArrival;
  pendingArrival = "none";
  return val;
}
