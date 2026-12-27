// Service-worker update policy (PR-081): a new build applies on the
// next load, never by reloading a live session mid-play.
export type SwUpdateAction = "next-load" | "none";

export function swUpdateAction(
  event: "controllerchange" | "updatefound",
  hadController: boolean,
): SwUpdateAction {
  if (!hadController) return "none"; // first install: nothing stale
  return event === "controllerchange" || event === "updatefound"
    ? "next-load" : "none";
}

export function shouldReloadForSwUpdate(): boolean {
  return false;
}
