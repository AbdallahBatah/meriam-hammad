import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import Flash from "@/components/admin/Flash";
import { saveSettings } from "../actions";

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("settings");
  const sp = await searchParams;
  const s = await getSettings();
  const F = ({ k, label, half = true, area = false, rtl = false, help }: { k: string; label: string; half?: boolean; area?: boolean; rtl?: boolean; help?: string }) => (
    <div className={"f" + (half ? " f--half" : "")}><label>{label}</label>{area ? <textarea name={k} defaultValue={s[k]} dir={rtl ? "rtl" : undefined} /> : <input name={k} defaultValue={s[k]} dir={rtl ? "rtl" : undefined} />}{help && <small>{help}</small>}</div>
  );
  return (
    <>
      <div className="a-top"><div><h1>Settings</h1><p>Website design, contact details, social links, payment instructions and the AI assistant.</p></div></div>
      <Flash sp={sp} />
      <form action={saveSettings}>
        <div className="a-card"><h2>Website design</h2><div className="form-grid">
          <div className="f"><label>Design shown to visitors</label>
            <select name="site_theme" defaultValue={s.site_theme || "cream"}>
              <option value="cream">New design: calm, cream + olive green</option>
              <option value="white">New design: calm, white + deep olive</option>
              <option value="classic">Classic design: dark honey, with the flying bee, honeycomb background and 3D photo cube</option>
            </select>
            <small>Switch at any time: the content, pages, menu and forms stay the same; only the look and the animations change. To preview a design in your own browser without changing it for visitors, add ?theme=cream, ?theme=white or ?theme=classic to any page address (?theme=reset to go back).</small>
          </div>
          <div className="f"><label>Top of the homepage</label>
            <select name="home_hero" defaultValue={s.home_hero || "video"}>
              <option value="video">Video: Meriem with the bees, in one rounded frame</option>
              <option value="honeycomb">Honeycomb: seven hexagon photos with the video in the centre</option>
            </select>
            <small>Works with every design. Preview in your own browser: <a href="/?hero=video" target="_blank" rel="noopener">video</a> · <a href="/?hero=honeycomb" target="_blank" rel="noopener">honeycomb</a> · <a href="/?hero=reset" target="_blank" rel="noopener">back to saved</a>.</small>
          </div>
          <div className="f"><label>Quick preview</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a className="a-btn" href="/?theme=cream" target="_blank" rel="noopener">Cream</a>
              <a className="a-btn" href="/?theme=white" target="_blank" rel="noopener">White</a>
              <a className="a-btn" href="/?theme=classic" target="_blank" rel="noopener">Classic</a>
              <a className="a-btn" href="/?theme=reset" target="_blank" rel="noopener">Back to the saved design</a>
            </div>
            <small>Opens the site in a new tab with that design, only for you.</small>
          </div>
        </div></div>
        <div className="a-card"><h2>Contact</h2><div className="form-grid">
          <F k="contact_phone" label="Phone (as displayed)" /><F k="whatsapp" label="WhatsApp number (digits, with country code)" help="e.g. 971523977069" />
          <F k="contact_email" label="Public email" /><F k="notify_email" label="Send booking & lead alerts to" help="Needs SMTP secrets to send emails." />
          <F k="address_en" label="Address (EN)" /><F k="address_ar" label="Address (AR)" rtl />
          <F k="map_embed" label="Google Maps embed URL" half={false} help="Google Maps → Share → Embed a map → copy the src link." />
        </div></div>
        <div className="a-card"><h2>Social media</h2><div className="form-grid">
          <F k="instagram" label="Instagram URL" /><F k="facebook" label="Facebook URL" /><F k="linkedin" label="LinkedIn URL" /><F k="youtube" label="YouTube URL" /><F k="tiktok" label="TikTok URL" />
        </div></div>
        <div className="a-card"><h2>Payments</h2><div className="form-grid">
          <F k="bank_name" label="Bank name" /><F k="bank_account_name" label="Account name" /><F k="bank_iban" label="IBAN" /><F k="bank_swift" label="SWIFT" />
          <F k="payment_note_en" label="Payment note (EN)" area /><F k="payment_note_ar" label="Payment note (AR)" area rtl />
        </div><p style={{ fontSize: 12.5, color: "var(--a-mute)" }}>Shown after booking and in confirmation emails, and used by the AI assistant. Online card payment (Stripe / Network International) can be plugged in later.</p></div>
        <div className="a-card"><h2>AI assistant (Gemini)</h2><div className="form-grid">
          <input type="hidden" name="_ai" value="1" />
          <div className="f f--half"><label className="switch"><input type="checkbox" name="ai_enabled" defaultChecked={s.ai_enabled !== "false"} /> Assistant switched on</label><small>{process.env.GEMINI_API_KEY ? "API key detected ✓" : "Add GEMINI_API_KEY in your hosting secrets."}</small></div>
          <F k="ai_model" label="Gemini model" help="e.g. gemini-3.6-flash or gemini-3.5-flash-lite" />
          <F k="ai_extra" label="Extra knowledge & rules for the assistant" half={false} area help="Anything the assistant should know: locations, what to bring, policies, tone…" />
        </div><p style={{ fontSize: 12.5, color: "var(--a-mute)" }}>The assistant already knows your programmes, dates, seats, prices, FAQ and payment notes from this panel — update those and it updates instantly.</p></div>
        <div style={{ position: "sticky", bottom: 0, background: "var(--a-bg)", padding: "14px 0" }}><button className="a-btn a-btn--primary">Save settings</button></div>
      </form>
    </>
  );
}
