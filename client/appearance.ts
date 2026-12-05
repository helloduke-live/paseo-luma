import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

const effectStyle = z.enum(["firefly", "blend", "breathe", "wave"]);

export const gradientIds = ["linked", "neon", "amber", "grove", "moon"] as const;

export const appearance = defineSettings({
  id: "appearance",
  scope: "device",
  version: 4,
  migrate(values, fromVersion) {
    if (fromVersion === 3) return values;
    if (fromVersion !== 1 && fromVersion !== 2) throw new Error("无法迁移此外观设置版本");
    // Both older versions had one retired default style. Keep the other named styles.
    const migrated = z
      .object({
        effect: z.string().pipe(effectStyle.catch("firefly")).default("firefly"),
      })
      .passthrough()
      .parse(values);
    if (fromVersion === 2) return migrated;
    const { motion, ...rest } = z
      .object({ motion: z.boolean().default(true) })
      .passthrough()
      .parse(migrated);
    return { ...rest, playback: motion ? "system" : "off" };
  },
  schema: z.object({
    palette: z.enum(["aurora", "dusk", "lagoon"]).default("aurora"),
    workspaceGradient: z.enum(gradientIds).default("linked"),
    draftBackground: z.boolean().default(true),
    glow: z.boolean().default(true),
    rim: z.boolean().default(true),
    playback: z.enum(["system", "on", "off"]).default("system"),
    effect: effectStyle.default("firefly"),
    strength: z.enum(["soft", "medium", "bright"]).default("medium"),
    speed: z.enum(["slow", "normal", "fast"]).default("normal"),
  }),
});
export type Appearance = z.output<typeof appearance.schema>;

export const palettes = {
  aurora: ["#37cfc1", "#8783f6", "#e986b3"],
  dusk: ["#faab70", "#ee789f", "#967bdb"],
  lagoon: ["#48c6a0", "#50afea", "#7295ea"],
} as const;
export type ComposerAppearance = Omit<Appearance, "draftBackground" | "workspaceGradient">;

export const gradientLabels = {
  linked: "跟随配色",
  neon: "霓虹天际",
  amber: "琥珀暮光",
  grove: "松林薄雾",
  moon: "靛蓝月色",
} as const;
const workspaceColors = {
  neon: ["#45b8f6", "#8454ea", "#e971d4"],
  amber: ["#ffc067", "#e06e3b", "#a03c59"],
  grove: ["#5aa484", "#9ac990", "#d3db9a"],
  moon: ["#465da8", "#899bcf", "#c4d3ea"],
} as const;
export function gradientColors(
  gradient: Appearance["workspaceGradient"],
  palette: Appearance["palette"],
) {
  return gradient === "linked" ? palettes[palette] : workspaceColors[gradient];
}

export const intensity = { soft: 0.42, medium: 0.68, bright: 0.92 } as const;
export const period = { slow: 11000, normal: 7000, fast: 3600 } as const;
