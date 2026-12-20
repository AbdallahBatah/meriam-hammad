import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const Arrow = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} className={"arr " + (p.className || "")}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const Chevron = (p: P) => (<svg viewBox="0 0 10 6" {...base} {...p}><path d="M1 1l4 4 4-4" /></svg>);
export const Calendar = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>);
export const Hive = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M7 4h10l3 4H4l3-4zM4 8h16v4H4zM5 12h14v4H5zM6 16h12v4H6z" /><path d="M11 20v-2h2v2" /></svg>);
export const Swarm = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3c3 0 5 2 5 5 0 4-3 6-5 9-2-3-5-5-5-9 0-3 2-5 5-5z" /><path d="M8.5 9h7M8.6 12h6.8M10 15h4" /></svg>);
export const School = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6" /></svg>);
export const Spark = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg>);
export const Gift = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="8" width="18" height="13" rx="1.5" /><path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z" /></svg>);
export const Flask = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3" /><path d="M7 15h10" /></svg>);
export const Leaf = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 19c0-8 5-14 15-15 0 10-6 15-14 15" /><path d="M5 19l7-7" /></svg>);
export const Image = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 17l-5-5-9 8" /></svg>);
export const Pen = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" /></svg>);
export const Help = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.7-2.5 2-2.5 3.5M12 17h.01" /></svg>);
export const User = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>);
export const Phone = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>);
export const Mail = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>);
export const Pin = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>);
export const Clock = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const Send = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 12h14M12 5l7 7-7 7" /></svg>);
export const Chat = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 5h16v11H9l-5 4V5z" /><path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth="2.4" /></svg>);
export const WhatsApp = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 000-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 001.8-1.3 2.2 2.2 0 00.1-1.3c0-.1-.2-.2-.5-.3z" /></svg>
);
export const Instagram = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" strokeWidth="2.4" /></svg>);
export const Facebook = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.2 2C11 2 10.3 4.4 10.3 6v2.5H8V12h2.3v10H14V12h2.7l.4-3.5H14z" /></svg>);
export const LinkedIn = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1a4.2 4.2 0 013.8-2c4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z" /></svg>);
export const YouTube = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M22 8.2a3 3 0 00-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 002 8.2 31 31 0 001.6 12 31 31 0 002 15.8a3 3 0 002.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 002.1-2.1 31 31 0 00.4-3.8 31 31 0 00-.4-3.8zM10 15V9l5.2 3L10 15z" /></svg>);
export const TikTok = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M16.6 5.8A4.3 4.3 0 0115.5 3h-3.2v12.4a2.6 2.6 0 11-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.8 5.8 0 105 5.8V9a7.4 7.4 0 004.3 1.4V7.2a4.3 4.3 0 01-3.2-1.4z" /></svg>);

export const Drop = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3c3.5 4.5 6 7.6 6 10.6A6 6 0 016 13.6C6 10.6 8.5 7.5 12 3z" /><path d="M9.2 14.2a2.9 2.9 0 002.8 2.6" /></svg>);
export const Users = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.8-3.4 3.2-5.2 6-5.2s5.2 1.8 6 5.2" /><path d="M15.5 5.2a3 3 0 010 5.6M17.5 14.4c2 .6 3.1 2.3 3.5 5.6" /></svg>);

export const GLYPHS: Record<string, (p: P) => React.JSX.Element> = {
  training: Hive, tasting: Drop, users: Users, relocation: Swarm, school: School, workshop: Spark, event: Gift, research: Flask,
  community: Leaf, gallery: Image, journal: Pen, faq: Help, founder: User, story: Leaf,
};
