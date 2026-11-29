import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

// "More than a School" — the three feature cards as luxury standing books.
const BOOKS = [
  { icon: GraduationCap, title: "Academic Excellence", text: "Meaningful learning, strong foundations and a culture of achievement.", vol: "I" },
  { icon: BookOpen, title: "Discovery & Innovation", text: "Science, technology and practical learning that bring ideas to life.", vol: "II" },
  { icon: ShieldCheck, title: "Character & Leadership", text: "Respect, responsibility, teamwork and the confidence to lead.", vol: "III" },
];

const BOOKS_CSS = `
.bf-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:34px; margin-top:46px; perspective:1600px; }
.bf-book { position:relative; display:grid; grid-template-columns:30px 1fr; min-height:330px; border-radius:4px 10px 10px 4px; cursor:default;
  transform:rotateY(-9deg); transform-origin:left center; transition:transform .7s cubic-bezier(.2,.8,.2,1), box-shadow .7s ease;
  box-shadow:-8px 14px 26px rgba(0,0,0,.6), 0 30px 40px -10px rgba(0,0,0,.7); }
.bf-book:hover { transform:rotateY(-2deg) translateY(-8px); box-shadow:-4px 22px 34px rgba(0,0,0,.65),0 0 40px rgba(217,180,91,.22),0 40px 50px -10px rgba(0,0,0,.75); }
/* page block seen on the right and bottom edges */
.bf-book::before { content:""; position:absolute; top:5px; bottom:5px; right:-9px; width:11px; border-radius:0 4px 4px 0; z-index:-1;
  background:repeating-linear-gradient(180deg,#f1e4b0 0 2px,#bfa45a 2px 3px); box-shadow:2px 2px 6px rgba(0,0,0,.5); }
.bf-book::after { content:""; position:absolute; left:34px; right:-6px; bottom:-8px; height:10px; border-radius:0 0 6px 6px; z-index:-1;
  background:repeating-linear-gradient(90deg,#f1e4b0 0 2px,#bfa45a 2px 3px); }
/* spine */
.bf-spine { position:relative; border-radius:4px 0 0 4px; display:flex; flex-direction:column; align-items:center; justify-content:space-between; padding:26px 0;
  background:linear-gradient(90deg,#0d0805,#2a1c10 45%,#120b06); border-right:1px solid rgba(0,0,0,.7); box-shadow:inset -3px 0 6px rgba(0,0,0,.6); }
.bf-spine i { display:block; width:100%; height:5px; background:linear-gradient(180deg,#8a6a22,#f5df9a 50%,#8a6a22); }
.bf-spine b { writing-mode:vertical-rl; transform:rotate(180deg); font-family:'Playfair Display',Georgia,serif; font-size:11px; letter-spacing:.3em; color:#d9b45b; font-weight:600; }
/* front cover */
.bf-cover { position:relative; padding:28px 24px 30px; border-radius:0 10px 10px 0; overflow:hidden; display:flex; flex-direction:column;
  background:radial-gradient(ellipse at 30% 15%,#32231a,#17100a 62%,#0d0805);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.7),inset 6px 0 12px -4px rgba(0,0,0,.7); }
.bf-cover::before { content:""; position:absolute; inset:10px; border:1px solid rgba(217,180,91,.8); border-radius:5px; pointer-events:none; }
.bf-cover::after { content:""; position:absolute; inset:15px; border:1px solid rgba(217,180,91,.3); border-radius:3px; pointer-events:none; }
.bf-sheen { position:absolute; inset:0; pointer-events:none; background:linear-gradient(115deg,transparent 38%,rgba(255,225,140,.18) 50%,transparent 62%); background-size:260% 100%; background-position:130% 0; transition:background-position 1.1s ease; }
.bf-book:hover .bf-sheen { background-position:-130% 0; }
.bf-vol { position:relative; text-align:center; font-size:10px; letter-spacing:.34em; color:#b8923a; margin:6px 0 20px; }
.bf-emblem { position:relative; width:62px; height:62px; margin:0 auto 18px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#1a1205;
  background:radial-gradient(circle at 35% 30%,#fff3c2,#e0b956 55%,#8a6a22); box-shadow:0 0 0 3px #17100a,0 0 0 4px #d9b45b,0 6px 14px rgba(0,0,0,.6); }
.bf-title { position:relative; font-family:'Playfair Display',Georgia,serif; font-weight:700; font-size:21px; line-height:1.25; text-align:center; margin:0 0 12px;
  background:linear-gradient(180deg,#fff3c2,#e0b956 55%,#b98d2f); -webkit-background-clip:text; background-clip:text; color:transparent; }
.bf-orn { position:relative; display:flex; align-items:center; justify-content:center; gap:9px; color:#d9b45b; font-size:8px; margin:0 0 14px; }
.bf-orn u { display:block; width:34px; height:1px; background:#b8923a; }
.bf-text { position:relative; margin:0; text-align:center; color:#cfcbbd; font-size:13px; line-height:1.85; }
/* ribbon bookmark */
.bf-ribbon { position:absolute; bottom:-22px; right:34px; width:16px; height:48px; z-index:2; background:linear-gradient(90deg,#7a0f1a,#b3202e); clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%); box-shadow:0 4px 8px rgba(0,0,0,.4); }
@media(max-width:950px){ .bf-grid { grid-template-columns:1fr 1fr; } }
@media(max-width:640px){ .bf-grid { grid-template-columns:1fr; gap:38px; } .bf-book { min-height:0; transform:none; } }
@media (prefers-reduced-motion: reduce){ .bf-book, .bf-sheen { transition:none; } }
`;

export default function BookFeatures() {
  return (
    <div className="bf-grid">
      <style>{BOOKS_CSS}</style>
      {BOOKS.map(({ icon: Icon, title, text, vol }) => (
        <article className="bf-book" key={title}>
          <div className="bf-spine"><i /><b>PRESTIGIOUS YOUTH ACADEMY</b><i /></div>
          <div className="bf-cover">
            <div className="bf-sheen" />
            <div className="bf-vol">VOLUME {vol}</div>
            <div className="bf-emblem"><Icon size={28} strokeWidth={1.8} /></div>
            <h3 className="bf-title">{title}</h3>
            <div className="bf-orn"><u />◆<u /></div>
            <p className="bf-text">{text}</p>
          </div>
          <span className="bf-ribbon" />
        </article>
      ))}
    </div>
  );
}
