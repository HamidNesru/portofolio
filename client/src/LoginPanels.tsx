import { useState, type FormEvent } from "react";
import { useLang } from "./lang";

// Teacher + Parent sign-in panels, side by side on the public home page (after the hero).
// Both use the school's normal sign-in: the account the Admin created.
// Photos: client/public/teacher.jpg and client/public/parent.jpg
const PANEL_CSS = `
.lp-section { padding:64px clamp(18px,5vw,76px) 20px; background:#080909; }
.lp-grid { display:grid; grid-template-columns:1fr 1fr; gap:34px; max-width:1180px; margin:0 auto; }
.lp-card { position:relative; display:flex; flex-direction:column; border-radius:20px; overflow:hidden; background:linear-gradient(160deg,#101312,#090a0a);
  border:1.5px solid #3b8cff; animation:lpBulb 2.6s ease-in-out infinite; }
.lp-card.b { animation-delay:1.3s; }
@keyframes lpBulb {
  0%,100% { box-shadow:0 0 6px rgba(59,140,255,.45),0 0 16px rgba(59,140,255,.25),inset 0 0 10px rgba(59,140,255,.12); border-color:rgba(59,140,255,.65); }
  50%     { box-shadow:0 0 14px rgba(90,170,255,.95),0 0 38px rgba(59,140,255,.6),0 0 70px rgba(59,140,255,.3),inset 0 0 18px rgba(90,170,255,.28); border-color:#8cc4ff; }
}
.lp-photo { background:#050606; display:flex; align-items:center; justify-content:center; border-bottom:1px solid rgba(217,180,91,.3); }
.lp-photo img { display:block; width:100%; height:auto; max-height:340px; object-fit:contain; }
.lp-body { padding:clamp(22px,3vw,36px); }
.lp-title { font-family:'Playfair Display',Georgia,serif; font-size:clamp(24px,3vw,32px); line-height:1.15; margin:10px 0 8px; }
.lp-copy { color:#b8b7ad; font-size:12.5px; line-height:1.8; margin:0 0 18px; }
.lp-err { margin-top:12px; color:#ff9d8f; font-size:12px; line-height:1.6; }
@media(max-width:900px){ .lp-grid { grid-template-columns:1fr; } }
@media (prefers-reduced-motion: reduce){ .lp-card { animation:none; box-shadow:0 0 18px rgba(59,140,255,.6); } }
`;

interface Props { busy: boolean; error: string; onSignIn: (email: string, password: string) => void; }

function Panel({ kind, eyebrow, title, gold, copy, photo, emailLabel, placeholder, button, busy, error, onSignIn }: {
  kind: "a" | "b"; eyebrow: string; title: string; gold: string; copy: string; photo: string; emailLabel: string; placeholder: string; button: string;
} & Props) {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mine, setMine] = useState(false); // show the error only under the panel that was used
  const submit = (e: FormEvent) => { e.preventDefault(); setMine(true); onSignIn(email.trim(), password); };
  return (
    <div className={`lp-card ${kind}`}>
      <div className="lp-photo"><img src={photo} alt={title} loading="lazy" /></div>
      <div className="lp-body">
        <div className="eyebrow">{eyebrow}</div>
        <h2 className="lp-title">{title} <span className="gold-text">{gold}</span></h2>
        <p className="lp-copy">{copy}</p>
        <form onSubmit={submit}>
          <label className="small-label">{emailLabel}</label>
          <input className="login-input" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} />
          <div style={{ marginTop: 14 }}>
            <label className="small-label">{t.password}</label>
            <input className="login-input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.yourPassword} />
          </div>
          <button className="gold-button" disabled={busy} style={{ width: "100%", marginTop: 20 }}>{busy && mine ? t.signingIn : button}</button>
          {mine && error && <div className="lp-err">{error}</div>}
        </form>
      </div>
    </div>
  );
}

export default function LoginPanels(p: Props) {
  const { t } = useLang();
  return (
    <section className="lp-section" id="portal-login">
      <style>{PANEL_CSS}</style>
      <div className="lp-grid">
        <Panel kind="a" eyebrow={t.teacherEyebrow} title={t.teacherWord} gold={t.signInWord} photo="/teacher.jpg" emailLabel={t.teacherEmail} placeholder={t.teacherPh}
          copy={t.teacherCopy} button={t.teacherBtn} {...p} />
        <Panel kind="b" eyebrow={t.parentEyebrow} title={t.parentWord} gold={t.signInWord} photo="/parent.jpg" emailLabel={t.parentEmail} placeholder={t.parentPh}
          copy={t.parentCopy} button={t.parentBtn} {...p} />
      </div>
    </section>
  );
}
