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

export async function getTheme(): Promise<Theme> {
  const [jar, s] = await Promise.all([cookies(), getSettings()]);
  return valid(jar.get("swarm_theme")?.value) ?? valid(s.site_theme) ?? "cream";
}
