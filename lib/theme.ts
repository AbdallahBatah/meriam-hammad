import "server-only";
import { cookies } from "next/headers";
import { getSettings } from "./settings";

/**
 * Website design, chosen in Admin → Settings → Website design.
 *  - cream / white: calm light design (soft fade-ins only)
 *  - classic: the original dark honey design with the flying bee, hex field, cube and smooth scroll
 * A visitor's own browser can preview another design with ?theme=cream|white|classic (?theme=reset clears it).
 */
export type Theme = "cream" | "white" | "classic";
export const THEMES: Theme[] = ["cream", "white", "classic"];
const valid = (v?: string | null): Theme | undefined => (THEMES as string[]).includes(v || "") ? (v as Theme) : undefined;

/**
 * Top of the homepage, chosen in Admin → Settings → Website design:
 *  - video: the bee-beard video in one rounded frame (default)
 *  - honeycomb: the seven-hexagon photo mosaic with the video in the centre
 * Preview in your own browser with ?hero=video|honeycomb (?hero=reset clears it).
 */
export type Hero = "video" | "honeycomb";
const validHero = (v?: string | null): Hero | undefined => (v === "video" || v === "honeycomb" ? v : undefined);
export async function getHero(): Promise<Hero> {
  const [jar, s] = await Promise.all([cookies(), getSettings()]);
  return validHero(jar.get("swarm_hero")?.value) ?? validHero(s.home_hero) ?? "video";
}

export async function getTheme(): Promise<Theme> {
  const [jar, s] = await Promise.all([cookies(), getSettings()]);
  return valid(jar.get("swarm_theme")?.value) ?? valid(s.site_theme) ?? "cream";
}
