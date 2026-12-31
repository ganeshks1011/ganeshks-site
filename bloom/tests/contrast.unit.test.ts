// PR-087: audited text foreground/background pairs in the shipped
// CSS must meet WCAG contrast (4.5:1 text, unrounded). The pairs are
// read from src/styles.css + src/ui/components.css (last declaration
// wins, as in the cascade for equal specificity), so recolouring a
// text-bearing element below the floor fails this suite. Decorative
// colour (grass, sprites, progress fills, borders), disabled/inactive
// controls (WCAG 1.4.3 exemption) and icon-only glyphs with a text
// label beside them are not text pairs and are not listed.
// Run: bun test tests/contrast.unit.test.ts
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const css = ["src/styles.css", "src/ui/components.css"]
  .map((file) => readFileSync(join(root, file), "utf8"))
  .join("\n")
  .replace(/url\(data:[^)]+\)/g, "url(data:)")
  .replace(/\/\*[\s\S]*?\*\//g, "");

// selector -> property -> last declared value
const declarations = new Map<string, Map<string, string>>();
for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const selectors = rule[1].split(",").map((part) => part.trim());
  for (const declaration of rule[2].split(";")) {
    const colon = declaration.indexOf(":");
    if (colon < 0) continue;
    const property = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    for (const selector of selectors) {
      if (!declarations.has(selector)) {
        declarations.set(selector, new Map());
      }
      declarations.get(selector)!.set(property, value);
    }
  }
}

function declared(selector: string, property: string): string {
  const value = declarations.get(selector)?.get(property);
  if (!value) throw new Error(`no ${property} declared for ${selector}`);
  return value;
}

type Rgb = [number, number, number];

function parseHex(value: string): Rgb {
  const variable = value.match(/var\((--[a-z0-9-]+)\)/i)?.[1];
  if (variable) return parseHex(declared(":root", variable));
  const hex = value.match(/#[0-9a-fA-F]{3,6}/)?.[0];
  if (!hex) throw new Error(`no hex colour in "${value}"`);
  const digits = hex.slice(1);
  const full = digits.length === 3
    ? [...digits].map((digit) => digit + digit).join("")
    : digits;
  return [0, 2, 4].map(
    (index) => parseInt(full.slice(index, index + 2), 16),
  ) as Rgb;
}

function luminance([red, green, blue]: Rgb): number {
  const channel = (value: number) => {
    const scaled = value / 255;
    return scaled <= 0.03928
      ? scaled / 12.92
      : ((scaled + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(red) + 0.7152 * channel(green)
    + 0.0722 * channel(blue);
}

function contrastRatio(foreground: Rgb, background: Rgb): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)]
    .sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

// A pair is [label, foreground, background]; each side is either a
// selector (its color/background declaration) or a literal hex for
// the inherited surface the text sits on (sheet cream #f6e5bd,
// card paper #fff8e6).
type Side = { selector: string; property: "color" | "background" }
  | { hex: string };
const fg = (selector: string): Side => ({ selector, property: "color" });
const bg = (selector: string): Side => ({ selector, property: "background" });
const hex = (value: string): Side => ({ hex: value });

function rgbOf(side: Side): Rgb {
  return parseHex("hex" in side
    ? side.hex
    : declared(side.selector, side.property));
}

const TEXT_PAIRS: Array<[string, Side, Side]> = [
  // HUD / dock
  ["coin pill text", fg(".pill"), bg(".pill")],
  ["goal text", fg("#goal"), bg("#goal")],
  ["goal emphasis", fg("#goal b"), hex("#f6e5bd")],
  ["order chip text", fg("#orderChip"), bg("#orderChip")],
  ["ready pill text", fg("#ready"), bg("#ready")],
  ["hint text", fg("#hint"), bg("#hint")],
  ["armed pill text", fg("#armed"), bg("#armed")],
  ["dock button text on lightest gradient stop",
    fg("#bottom button"), hex("#5a3a26")],
  ["seed meta on lightest gradient stop",
    fg("#seedsBtn .seedMeta small"), hex("#5a3a26")],
  ["tool label on selected gradient stop",
    fg(".toolLabel"), hex("#7a4a21")],
  ["sow badge count", fg(".badge"), bg(".badge")],
  ["water badge count",
    fg(".badge"), bg('.modeBtn[data-mode="water"] .badge')],
  ["harvest badge count",
    fg(".badge"), bg('.modeBtn[data-mode="harvest"] .badge')],
  ["pond badge count", fg(".badge"), bg(".badge.pondBadge")],
  ["cost badge count", fg(".costBadge"), bg(".costBadge")],
  ["market badge count", fg(".marketBadge"), bg(".marketBadge")],
  ["market discount deal", fg('#marketBtn[data-kind="discount"] .mDeal'),
    hex("#35241f")],
  ["market premium deal", fg('#marketBtn[data-kind="premium"] .mDeal'),
    hex("#35241f")],
  ["toast text", fg("#toast"), bg("#toast")],
  ["frontier button text", fg("#frontier"), bg("#frontier")],
  // Sheets and cards on cream / paper
  ["sheet heading", fg(".sheet h3"), hex("#f6e5bd")],
  ["sheet body", hex("#4a3826"), hex("#f6e5bd")],
  ["seed card text", fg(".seed"), bg(".seed")],
  ["seed card price", fg(".seed small"), hex("#fff8e6")],
  ["seed badge count", fg(".seed .badge"), bg(".seed .badge")],
  ["primary button text", fg(".bigbtn"), bg(".bigbtn")],
  ["ghost button text", fg(".ghostbtn"), hex("#f6e5bd")],
  ["menu heading", fg(".menuHead"), hex("#f6e5bd")],
  ["status pill text", fg(".statusPill"), bg(".statusPill")],
  ["stage steps", fg(".stageSteps"), hex("#f6e5bd")],
  ["name meta", fg(".nameMeta"), hex("#f6e5bd")],
  ["postcard link text", fg("#postcardLinkText"), hex("#f6e5bd")],
  ["discovery heading", fg("#discovery b"), hex("#f6e5bd")],
  ["discovery body", fg("#discovery p"), hex("#f6e5bd")],
  ["discovery button text", fg("#discovery .dBtn"), bg("#discovery .dBtn")],
  ["choice card text", fg(".choiceCard"), bg(".choiceCard")],
  ["choice card detail", fg(".choiceCard small"), hex("#fff8e6")],
  ["chip text", fg(".chip"), bg(".chip")],
  ["chip detail", fg(".chip small"), hex("#fff8e6")],
  ["detail chip text", fg(".detailChip"), bg(".detailChip")],
  ["harmony chip text",
    fg(".detailChip.harmonyChip"), bg(".detailChip.harmonyChip")],
  ["gift badge text", fg(".giftBadge"), bg(".giftBadge")],
  ["keepsake badge text", fg(".keepsakeBadge"), bg(".keepsakeBadge")],
  ["tomorrow row text", fg(".tomRow"), bg(".tomRow")],
  ["tomorrow detail", fg(".tomText small"), hex("#fff8e6")],
  ["tomorrow count", fg(".tomCount"), hex("#fff8e6")],
  ["tomorrow reward", fg(".tomReward"), bg(".tomReward")],
  ["tomorrow chevron", fg(".tomChev"), hex("#fff8e6")],
  ["land price", fg(".landPrice .price"), hex("#f6e5bd")],
  ["land price shortfall", fg(".landPrice .price.poor"), hex("#f6e5bd")],
  ["land price delta", fg(".landPrice .delta"), hex("#f6e5bd")],
  ["land delta shortfall", fg(".landPrice .delta.poor b"), hex("#f6e5bd")],
  ["land delta arrow", fg(".landPrice .delta .deltaArrow"), hex("#f6e5bd")],
  ["land buy button text", fg("#buyBtn"), bg("#buyBtn")],
  // Disabled Buy is a plain line on the sheet, no button fill.
  ["land buy disabled text", fg("#buyBtn:disabled"), hex("#f6e5bd")],
  // Canvas label pill colours live in src/ui/landSheet.ts
  // (SELECTED_PILL / PILL_TEXT); keep these literals in sync.
  ["land selected label text", hex("#f6e5bd"), hex("#2e5b34")],
  ["land cell arrow on candidate", fg(".landCell .arr"), hex("#c9cf8a")],
  ["land cell arrow on selected", fg(".landCell .arr"), hex("#e9b842")],
  ["install step number", fg(".installStep i"), bg(".installStep i")],
  ["help kicker", fg(".helpKicker"), hex("#f6e5bd")],
  ["help loop text", fg(".helpLoop li"), hex("#fff8e6")],
  ["help arrow", fg(".helpLoop .helpArrow"), hex("#fff8e6")],
  ["help legend detail", fg(".helpLegend small"), hex("#f6e5bd")],
  ["tip text", fg("#tipPop"), bg("#tipPop")],
  ["tip ok button", fg("#tipPop .tipOk"), bg("#tipPop .tipOk")],
  ["tip skip button", fg("#tipPop .tipSkip"), hex("#fff8e6")],
  ["wrong-tap words", fg("#wrongTap .wrongWords"),
    bg("#wrongTap .wrongWords")],
  ["clear plot link", fg("#plantSheet #clearPlotBtn"), hex("#f6e5bd")],
  ["clear plot armed", fg("#plantSheet #clearPlotBtn.armed"),
    bg("#plantSheet #clearPlotBtn.armed")],
  ["mystery copy", fg(".mysteryCopy"), hex("#f6e5bd")],
  ["mystery button text", fg(".bigbtn"), bg("#mysterySheet .bigbtn")],
  // Picker
  ["group tab text", fg(".groupTab"), bg(".groupTab")],
  ["selected group tab text", fg(".groupTab.sel"), bg(".groupTab.sel")],
  ["picker note", hex("#4a3826"), hex("#f6e5bd")],
  ["picker message", fg(".pickerMsg"), bg(".pickerMsg")],
  ["picker message button",
    fg(".pickerMsg button"), bg(".pickerMsg button")],
  ["more seeds button", fg(".moreSeeds"), bg(".moreSeeds")],
  ["picker empty text", fg(".pickerEmpty"), hex("#f6e5bd")],
  ["picker heading", fg("#picker .pickerHead"), hex("#f6e5bd")],
  ["picker close glyph",
    fg("#picker .pickerClose"), bg("#picker .pickerClose")],
  ["seed card name", fg("#picker .seedCard"), bg("#picker .seedCard")],
  ["seed card detail", fg("#picker .seedCard small"), hex("#fff8e6")],
  ["seed card gloss", fg("#picker .seedCard .gl"), hex("#fff8e6")],
  ["seed card condition", fg("#picker .seedCard small.cond"), hex("#fff8e6")],
  ["seed card need word", fg("#picker .seedCard .needWord"), hex("#fff8e6")],
  ["seed card meta row", fg("#picker .seedCard .metaRow"), hex("#fff8e6")],
  ["seed card shortfall meta",
    fg("#picker .seedCard.poor .metaRow"), hex("#fff8e6")],
  ["seed card current tick",
    fg("#picker .seedCard.current::after"),
    bg("#picker .seedCard.current::after")],
  ["seed detail text", fg(".seedDetail"), bg(".seedDetail")],
  ["seed detail plant button",
    fg("#picker .seedDetail .plantBtn"), bg("#picker .seedDetail .plantBtn")],
  ["seed detail toggle",
    fg("#picker .seedDetail .detailToggle"),
    bg("#picker .seedDetail .detailToggle")],
  ["seed card corner badge",
    fg("#picker .seedCard .badgeTL"), bg("#picker .seedCard .badgeTL")],
  // Level sheet: milestone stones and seals
  ["milestone stone number", fg(".stone"), bg(".stone")],
  ["done milestone stone number", fg(".stone.done"), bg(".stone.done")],
  ["current milestone stone number", fg(".stone.cur"), bg(".stone.cur")],
  ["seal label", fg(".seal"), bg(".seal")],
  ["seal done tick", fg(".seal .ck"), hex("#e6f0d8")],
  ["seal todo ring", fg(".seal .todo"), hex("#fff8e6")],
  ["seal detail", fg(".seal small"), hex("#fff8e6")],
  ["prediction label", fg(".pred"), bg(".pred")],
  ["level hint", fg(".predHint"), hex("#f6e5bd")],
  // Pet sheet
  ["pet hearts count", fg("#petHearts"), bg("#petHearts")],
  ["pet intro text", fg(".petIntro"), bg(".petIntro")],
  ["pet arrow", fg(".petArrow"), hex("#fff8e6")],
  ["pet name text", fg("#petName"), bg("#petName")],
  ["pet name placeholder", fg("#petName::placeholder"), hex("#fff8e6")],
  ["pet favour plant", fg(".petFavour .favourPlant"),
    bg(".petFavour .favourPlant")],
  ["pet favour button", fg(".petFavour button"), bg(".petFavour button")],
  ["pet action glyph", fg(".petBtn"), bg(".petBtn")],
  ["pet action on glyph", fg(".petBtn.on"), bg(".petBtn.on")],
  ["pet check tick", fg(".petCheck"), bg(".petCheck")],
  // Loading
  ["loading title", fg("#loading"), bg("#loading .lTitle")],
  ["loading label", fg("#loading .lLabel"), hex("#263b2c")],
  ["loading retry button", fg("#loading .retry"), bg("#loading .retry")],
  // Gardens / load sheet
  ["garden name", fg(".gardenMeta b"), hex("#fff8e6")],
  ["garden detail", fg(".gardenMeta span"), hex("#fff8e6")],
  ["garden here marker", fg(".gardenMeta .gardenHere"), hex("#fff8e6")],
  ["garden action button",
    fg(".gardenActions button"), bg(".gardenActions button")],
  ["garden primary action",
    fg(".gardenActions button.primary"),
    bg(".gardenActions button.primary")],
  ["garden danger action", fg(".gardenActions button.danger"),
    hex("#fff8e6")],
  ["garden confirm action",
    fg(".gardenActions button.confirm"),
    bg(".gardenActions button.confirm")],
  ["load error text", fg("#loadError"), hex("#f6e5bd")],
  // Component gallery mirrors of the same surfaces
  ["gallery toast text", fg(".bloom-toast"), bg(".bloom-toast")],
  ["gallery seed detail plant button",
    fg(".bloom-seed-detail .plantBtn"), bg(".bloom-seed-detail .plantBtn")],
  ["gallery mode badge count",
    fg(".bloom-mode-belt .badge"), bg(".bloom-mode-belt .badge")],
];

describe("text contrast (PR-087)", () => {
  for (const [label, foreground, background] of TEXT_PAIRS) {
    test(`${label} meets 4.5:1`, () => {
      expect(contrastRatio(rgbOf(foreground), rgbOf(background)))
        .toBeGreaterThanOrEqual(4.5);
    });
  }

  test("tool sub-label at its opacity meets 4.5:1 on the selected dock", () => {
    const opacity = parseFloat(declared(".toolSub", "opacity"));
    const cream = parseHex(declared(".toolSub", "color"));
    const dock = parseHex("#7a4a21");
    const blended = cream.map(
      (channel, index) =>
        Math.round(channel * opacity + dock[index] * (1 - opacity)),
    ) as Rgb;
    expect(contrastRatio(blended, dock)).toBeGreaterThanOrEqual(4.5);
  });

  test("coin pop backing meets 4.5:1 against the pop text", () => {
    const backing = parseHex(declared(".coinPop", "background"));
    const text = parseHex(declared(".coinPop", "color"));
    expect(contrastRatio(text, backing)).toBeGreaterThanOrEqual(4.5);
  });
});
