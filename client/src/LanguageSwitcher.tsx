import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LANGS, useLang } from "./lang";

const LANG_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;600;700;800&family=Noto+Serif+Ethiopic:wght@500;700;800&display=swap');
/* Amharic needs an Ethiopic font */
html[lang="am"] .pya-app, html[lang="am"] .pya-app button, html[lang="am"] .pya-app input { font-family:'Noto Sans Ethiopic','DM Sans',system-ui,sans-serif; }
html[lang="am"] .pya-app :is(h1,h2,h3,.serif,.pg-title,.pg-h,.pg-p,.pg-quote,.pg-list li,.bf-title,.bf-text,.brand-name,.section-heading,.library-showcase-title,.tl-title,.lp-title) { font-family:'Noto Serif Ethiopic','Playfair Display',Georgia,serif; letter-spacing:0; }
html[lang="am"] .pya-app :is(.eyebrow,.hero-kicker,.small-label,.pg-eyebrow,.bf-vol,.pg-campus span,.gold-button,.outline-button) { letter-spacing:.04em; }

.ls { position:relative; }
.ls-btn { display:flex; align-items:center; gap:8px; padding:10px 14px; border-radius:999px; cursor:pointer; color:#f5df9a; font:inherit; font-size:11px; letter-spacing:.12em; font-weight:600;
  background:rgba(217,180,91,.08); border:1px solid rgba(217,180,91,.5); transition:background .25s, box-shadow .25s; white-space:nowrap; }
.ls-btn:hover, .ls-btn.open { background:rgba(217,180,91,.18); box-shadow:0 0 18px rgba(217,180,91,.25); }
.ls-btn svg { flex:none; }
.ls-panel { position:absolute; right:0; top:calc(100% + 10px); width:250px; z-index:200; padding:14px; border-radius:14px;
  background:linear-gradient(160deg,#15110b,#0b0a08); border:1px solid rgba(217,180,91,.55); box-shadow:0 24px 60px rgba(0,0,0,.7),0 0 30px rgba(217,180,91,.15);
  animation:lsIn .25s ease both; }
@keyframes lsIn { from{opacity:0; transform:translateY(-6px)} to{opacity:1; transform:none} }
.ls-title { font-size:10px; letter-spacing:.28em; color:#b8923a; font-weight:700; margin:2px 4px 10px; text-transform:uppercase; }
.ls-item { width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 14px; margin-top:6px; border-radius:10px; cursor:pointer; font:inherit; font-size:14px; color:#e8e4d4;
  background:rgba(255,255,255,.03); border:1px solid rgba(217,180,91,.18); transition:background .2s, border-color .2s; text-align:left; }
.ls-item:hover { background:rgba(217,180,91,.12); border-color:rgba(217,180,91,.55); }
.ls-item.on { border-color:#d9b45b; background:rgba(217,180,91,.16); color:#f5df9a; }
.ls-item small { color:#92948d; font-size:10px; letter-spacing:.14em; margin-left:auto; margin-right:6px; }
@media(max-width:560px){ .ls-btn span.ls-lbl { display:none; } .ls-panel { width:230px; } }
`;

export default function LanguageSwitcher() {
  const { lang, t, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div className="ls" ref={box}>
      <style>{LANG_CSS}</style>
      <button className={`ls-btn ${open ? "open" : ""}`} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
        <Globe size={16} /><span className="ls-lbl">{current.label}</span><ChevronDown size={14} />
      </button>
      {open && (
        <div className="ls-panel" role="listbox">
          <div className="ls-title">{t.selectLanguage}</div>
          {LANGS.map((l) => (
            <button key={l.code} role="option" aria-selected={l.code === lang} className={`ls-item ${l.code === lang ? "on" : ""}`}
              onClick={() => { setLang(l.code); setOpen(false); }}>
              <span>{l.label}</span><small>{l.note}</small>{l.code === lang && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
