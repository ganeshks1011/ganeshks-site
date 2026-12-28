// Pet animals controller (PR-188): tap the dog or any visiting
// animal for an icon-only sheet — name, pet, feed, follow.
// First open shows one intro card; after that icons only.
import type { BloomContext, BloomModule } from "../app/index";
import { ANIMALS } from "../characters/index";
import type { AnimalKind } from "../characters/index";
import { iconHTML } from "../assets/index";
import {
  addHearts, canFeed, canPet, petDayKey, petHit, sanitizePetName,
} from "../systems/index";
import { ControllerBase } from "../core/base";

const INTRO_KEY = "bloom-pet-intro-seen";

export function registerPets(ctx: BloomContext): void {
  let current: AnimalKind = "dog";

  const record = (kind: AnimalKind) => {
    const friends = ctx.S.animalFriends ?? {};
    ctx.S.animalFriends = friends;
    const rec = friends[kind] ?? {};
    friends[kind] = rec;
    return rec;
  };
  const cfgOf = (kind: AnimalKind) =>
    ANIMALS.find((a) => a.kind === kind) ?? ANIMALS[0];
  const displayName = (kind: AnimalKind) =>
    record(kind).petName || cfgOf(kind).name;

  const render = (): void => {
    const cfg = cfgOf(current);
    const rec = record(current);
    const hero = document.getElementById("petHero");
    const name = document.getElementById("petName") as HTMLInputElement | null;
    const hearts = document.getElementById("petHearts");
    const feed = document.getElementById("petFeedBtn") as HTMLButtonElement | null;
    const follow = document.getElementById("petFollowBtn") as HTMLButtonElement | null;
    if (!hero || !name || !hearts || !feed || !follow) return;
    if (current === "dog") {
      // Front-facing hero dog, same cute style as visiting animals.
      hero.innerHTML = `<svg width="124" height="124" viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="22" cy="38" rx="13" ry="24" fill="#8a5a33" transform="rotate(14 22 38)"/>
        <ellipse cx="78" cy="38" rx="13" ry="24" fill="#8a5a33" transform="rotate(-14 78 38)"/>
        <ellipse cx="50" cy="46" rx="31" ry="29" fill="#c98d54"/>
        <ellipse cx="50" cy="60" rx="17" ry="13" fill="#f2ddba"/>
        <circle cx="38" cy="42" r="4.6" fill="#2b1c12"/><circle cx="62" cy="42" r="4.6" fill="#2b1c12"/>
        <circle cx="39.6" cy="40.4" r="1.5" fill="#fff"/><circle cx="63.6" cy="40.4" r="1.5" fill="#fff"/>
        <ellipse cx="50" cy="55" rx="6" ry="4.4" fill="#2b1c12"/>
        <path d="M50 59v4M50 63c-2 3-7 3-9 0M50 63c2 3 7 3 9 0" stroke="#2b1c12" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="29" cy="54" rx="6" ry="4" fill="#f0a8b8" opacity=".75"/>
        <ellipse cx="71" cy="54" rx="6" ry="4" fill="#f0a8b8" opacity=".75"/>
        <path d="M28 76h44l-4 8H32z" fill="#c7507a"/><circle cx="50" cy="86" r="5" fill="#f4c542"/>
        <ellipse cx="34" cy="94" rx="9" ry="5" fill="#c98d54"/><ellipse cx="66" cy="94" rx="9" ry="5" fill="#c98d54"/>
      </svg>`;
    } else {
      hero.innerHTML = iconHTML(`animal_${current}_idle`,
        current === "deer" ? 120 : 112, true);
    }
    if (document.activeElement !== name) name.value = rec.petName ?? "";
    name.placeholder = cfg.name;
    name.setAttribute("aria-label", `Rename ${displayName(current)}`);
    hearts.textContent = rec.hearts ? `♥ ${rec.hearts}` : "♡";
    hearts.setAttribute("aria-label", `${rec.hearts ?? 0} hearts`);
    const fed = !canFeed(rec, Date.now());
    feed.disabled = fed;
    feed.classList.toggle("done", fed);
feed.setAttribute("aria-label", `Feed ${displayName(current)}`);
    const following = !!rec.following;
    follow.classList.toggle("on", following);
    follow.setAttribute("aria-pressed", String(following));
    follow.setAttribute("aria-label", following
      ? `Stop following ${displayName(current)}`
      : `Follow ${displayName(current)}`);
    const pet = document.getElementById("petPetBtn");
    pet?.setAttribute("aria-label", `Pet ${displayName(current)}`);
    let seen = false;
    try { seen = localStorage.getItem(INTRO_KEY) === "1"; } catch { /* private mode */ }
    document.getElementById("petSheet")?.classList.toggle("petIntroPulse", !seen);
  };

  const celebrate = (amount: number): void => {
    const hero = document.getElementById("petHero");
    const hearts = document.getElementById("petHearts");
    hero?.classList.remove("happy"); void hero?.offsetWidth;
    hero?.classList.add("happy");
    hearts?.classList.remove("pop"); void hearts?.offsetWidth;
    hearts?.classList.add("pop");
    const rt = ctx.animalRuntime(current);
    const pos = rt?.smooth;
    if (pos) ctx.burst(pos.x, pos.y - 34, 0xf28ba8, 10 + amount * 4, true);
    ctx.pluck(880);
    ctx.buzz(14);
  };

  ctx.openPet = (kind: string): void => {
    if (ctx.visitMode) return;
    current = kind as AnimalKind;
    void ctx.loadAtlas(5).then(() => render());
    render();
    ctx.openSheet("petSheet");
  };

  /** World-space tap: nearest present animal wins. */
  ctx.petAt = (wx: number, wy: number): AnimalKind | null => {
    if (ctx.visitMode) return null;
    const presence = ctx.updateAnimalPresence(Date.now(), false);
    let best: AnimalKind | null = null;
    let bestDist = Infinity;
    for (const cfg of ANIMALS) {
      if (!presence[cfg.kind]?.present) continue;
      const pos = ctx.animalRuntime(cfg.kind)?.smooth;
      if (!pos || !petHit(pos, wx, wy, ctx.S.cam.z)) continue;
      const dist = Math.hypot(wx - pos.x, wy - pos.y);
      if (dist < bestDist) { bestDist = dist; best = cfg.kind; }
    }
    return best;
  };

  ctx.petState = () => ({
    kind: current,
    name: displayName(current),
    hearts: record(current).hearts ?? 0,
    following: !!record(current).following,
    canFeed: canFeed(record(current), Date.now()),
  });

  ctx.petAction = (action: string): boolean => {
    const rec = record(current);
    const now = Date.now();
    if (action === "pet") {
      if (!canPet(rec, now)) return false;
      rec.pettedAt = now;
      addHearts(rec, 1);
      celebrate(1);
    } else if (action === "feed") {
      if (!canFeed(rec, now)) return false;
      rec.fedDay = petDayKey(now);
      addHearts(rec, 2);
      celebrate(2);
    } else if (action === "follow") {
      rec.following = rec.following ? 0 : 1;
      ctx.pluck(rec.following ? 784 : 523);
      ctx.buzz(10);
    } else if (action === "name") {
      const input = document.getElementById("petName") as HTMLInputElement | null;
      rec.petName = sanitizePetName(input?.value ?? "") || undefined;
      ctx.pluck(659);
    } else {
      return false;
    }
    try { localStorage.setItem(INTRO_KEY, "1"); } catch { /* private mode */ }
    ctx.save();
    render();
    ctx.draw();
    return true;
  };
}

class PetsController extends ControllerBase {
  constructor(private readonly ctx: BloomContext) {
    super();
    const bind = (id: string, action: string) => {
      const el = document.getElementById(id);
      if (el) ctx.listen(el, "click", () => ctx.petAction(action));
    };
    bind("petPetBtn", "pet");
    bind("petFeedBtn", "feed");
    bind("petFollowBtn", "follow");
    const name = document.getElementById("petName");
    if (name) {
      ctx.listen(name, "change", () => ctx.petAction("name"));
      ctx.listen(name, "focus", () => (name as HTMLInputElement).select());
      ctx.listen(name, "keydown", (e: KeyboardEvent) => {
        if (e.key === "Enter") (name as HTMLInputElement).blur();
      });
    }
  }

  protected onDestroy(): void {
    this.ctx.destroyListeners("game/pets");
  }
}

export function initPets(ctx: BloomContext): BloomModule {
  return new PetsController(ctx);
}
