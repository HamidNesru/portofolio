import { useEffect, useState } from "react";
import { useLang } from "./lang";

// "Center of Educational Excellence" — public home page, above the Digital Library.
// Image: put E21.jpg in client/public (served as /E21.jpg).
// The book shows spread 1, waits FIRST_HOLD, turns the page by "hand", shows spread 2, waits SECOND_HOLD, turns back.
const FIRST_HOLD = 2000;   // ms the first spread stays open
const SECOND_HOLD = 6000;  // ms the second spread stays open
const TURN = 1900;         // ms the page takes to turn

const ACHIEVEMENT_CSS = `
.excel-section { padding:64px clamp(18px,5vw,76px) 56px; background:linear-gradient(180deg,#080909,#0d0f0e); }
.excel-card { display:grid; grid-template-columns:minmax(250px,38%) 1fr; max-width:1180px; margin:0 auto; overflow:hidden;
  position:relative; border-radius:18px; background:radial-gradient(ellipse at 70% 40%,rgba(217,180,91,.16),transparent 60%),#0a0b0a;
  box-shadow:0 24px 80px rgba(0,0,0,.55),0 0 45px rgba(217,180,91,.08); }
.excel-photo { padding:clamp(14px,2vw,24px); display:flex; }
.led-frame { position:relative; flex:1; min-height:360px; border-radius:14px; padding:8px; background:#050606; overflow:hidden; }
.led-frame .bgimg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:blur(22px) brightness(.4); transform:scale(1.25); }
.led-frame .fgimg { position:absolute; inset:8px; width:calc(100% - 16px); height:calc(100% - 16px); object-fit:contain; border-radius:8px; }
@media(max-width:900px){ .led-frame { min-height:0; aspect-ratio:4/5; max-height:560px; } }
@property --a { syntax:'<angle>'; initial-value:0deg; inherits:false; }
.led, .led-frame { box-shadow:0 0 0 1px rgba(255,210,100,.75),0 0 12px rgba(255,200,80,.65),0 0 30px rgba(255,190,60,.35),inset 0 0 14px rgba(255,200,80,.28); animation:ledPulse 3.2s ease-in-out infinite; }
.led::before, .led-frame::before { content:""; position:absolute; inset:0; border-radius:inherit; padding:3px; pointer-events:none; z-index:4;
  background:conic-gradient(from var(--a),rgba(255,214,110,.25) 0%,#fff3c2 10%,#ffd24d 18%,rgba(255,214,110,.25) 30%,rgba(255,214,110,.25) 50%,#fff3c2 60%,#ffd24d 68%,rgba(255,214,110,.25) 80%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);
  animation:ledSpin 5s linear infinite; }
@keyframes ledSpin { to { --a:360deg; } }
@keyframes ledPulse { 0%,100%{ box-shadow:0 0 0 1px rgba(255,210,100,.7),0 0 10px rgba(255,200,80,.55),0 0 24px rgba(255,190,60,.28),inset 0 0 12px rgba(255,200,80,.22); } 50%{ box-shadow:0 0 0 1px rgba(255,225,140,.95),0 0 18px rgba(255,205,90,.9),0 0 44px rgba(255,190,60,.5),inset 0 0 20px rgba(255,205,90,.4); } }
.excel-stage { display:flex; align-items:center; justify-content:center; padding:clamp(22px,3vw,44px); }

/* leather cover with gold foil */
.bk-cover { position:relative; width:100%; max-width:800px; padding:16px; border-radius:12px;
  background:radial-gradient(ellipse at 30% 20%,#2a1d12,#120c07 70%);
  box-shadow:0 44px 70px -14px rgba(0,0,0,.9),0 0 0 1px #6e5218,0 0 0 3px #120c07,0 0 0 4px #c9a042,0 0 60px rgba(217,180,91,.14); }
.bk-cover::before { content:""; position:absolute; inset:5px; border:1px solid rgba(217,180,91,.7); border-radius:8px; pointer-events:none; }
.bk-cover::after { content:""; position:absolute; inset:0; border-radius:12px; pointer-events:none; overflow:hidden;
  background:linear-gradient(115deg,transparent 40%,rgba(255,225,140,.16) 50%,transparent 60%); background-size:260% 100%; animation:bkSheen 7s ease-in-out infinite; }
@keyframes bkSheen { 0%{background-position:130% 0} 60%,100%{background-position:-130% 0} }

.bk-wrap { perspective:2200px; cursor:pointer; }
.book { position:relative; display:grid; grid-template-columns:1fr 1fr; perspective:2600px; border-radius:4px; transform:rotateX(3deg);
  box-shadow:
    -1px 2px 0 #efe0a8, -2px 3px 0 #bfa45a, -3px 5px 0 #f1e4b0, -4px 6px 0 #bfa45a, -5px 8px 0 #efe0a8, -6px 9px 0 #a98a3e,
     1px 2px 0 #efe0a8,  2px 3px 0 #bfa45a,  3px 5px 0 #f1e4b0,  4px 6px 0 #bfa45a,  5px 8px 0 #efe0a8,  6px 9px 0 #a98a3e,
    0 12px 0 #5a4210, 0 26px 34px rgba(0,0,0,.7); }
.bk-floor { position:absolute; left:6%; right:6%; bottom:-6px; height:26px; background:radial-gradient(ellipse at center,rgba(0,0,0,.75),transparent 70%); filter:blur(6px); z-index:-1; }
.bk-hint { position:absolute; left:50%; bottom:-30px; transform:translateX(-50%); font-size:10px; letter-spacing:.28em; color:#d9b45b; opacity:.0; transition:opacity .4s; white-space:nowrap; }
.bk-wrap:hover .bk-hint { opacity:.9; }
.book::after { content:""; position:absolute; top:0; bottom:0; left:50%; width:3px; margin-left:-1.5px; z-index:9; pointer-events:none;
  background:linear-gradient(90deg,rgba(60,40,5,.55),rgba(255,235,160,.5),rgba(60,40,5,.55)); }

.page { box-sizing:border-box; position:relative; overflow:hidden; padding:clamp(22px,3vw,40px) clamp(20px,2.6vw,36px); color:#1a1405; min-height:400px; padding-bottom:56px; display:flex; flex-direction:column;
  background:radial-gradient(ellipse at 40% 30%,rgba(255,255,255,.35),transparent 60%),repeating-linear-gradient(0deg,rgba(120,90,20,.05) 0 1px,transparent 1px 6px),repeating-linear-gradient(90deg,rgba(120,90,20,.025) 0 1px,transparent 1px 9px),linear-gradient(90deg,#e0c97c 0%,#f7ebbd 9%,#fbf1c9 52%,#ecd98f 94%,#d9c071 100%); }
.page.r { background:radial-gradient(ellipse at 60% 30%,rgba(255,255,255,.35),transparent 60%),repeating-linear-gradient(0deg,rgba(120,90,20,.05) 0 1px,transparent 1px 6px),repeating-linear-gradient(90deg,rgba(120,90,20,.025) 0 1px,transparent 1px 9px),linear-gradient(90deg,#d9c071 0%,#ecd98f 6%,#fbf1c9 48%,#f7ebbd 91%,#e0c97c 100%); }
.page.l { border-radius:4px 0 0 4px; } .page.r { border-radius:0 4px 4px 0; }
.page::after { content:""; position:absolute; top:0; bottom:0; width:16%; pointer-events:none; }
.page.l::after { right:0; width:20%; background:linear-gradient(90deg,transparent,rgba(90,62,10,.18) 55%,rgba(60,40,5,.55)); }
.page.r::after { left:0; width:20%; background:linear-gradient(270deg,transparent,rgba(90,62,10,.18) 55%,rgba(60,40,5,.55)); }
.page > * { position:relative; z-index:1; }
.pg-frame { position:absolute !important; inset:12px; border:1px solid rgba(122,90,18,.45); pointer-events:none; z-index:0 !important; }

/* each half is as tall as its tallest page, so no text is ever cut */
.cell { display:grid; } .cell > * { grid-area:1 / 1; } .cell .ghost { visibility:hidden; pointer-events:none; }
.leaf .face > .page { height:100%; }

/* the turning leaf */
.leaf { position:absolute; top:0; bottom:0; left:50%; width:50%; z-index:6; transform-origin:left center; transform-style:preserve-3d; }
.leaf .face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; }
.leaf .back { transform:rotateY(180deg); }
.leaf .shade { position:absolute; inset:0; z-index:5; pointer-events:none; opacity:0; background:linear-gradient(90deg,rgba(40,25,0,.55),rgba(40,25,0,.05) 70%); }
.leaf.done { transform:rotateY(-180deg); }
.leaf.fwd  { animation:bkFwd ${TURN}ms cubic-bezier(.45,.05,.25,1) forwards; }
.leaf.back-turn { animation:bkBack ${TURN}ms cubic-bezier(.45,.05,.25,1) forwards; }
.leaf.fwd .front .shade { animation:bkShadeIn ${TURN}ms ease-in-out forwards; }
.leaf.fwd .back  .shade { animation:bkShadeOut ${TURN}ms ease-in-out forwards; }
.leaf.back-turn .back  .shade { animation:bkShadeIn ${TURN}ms ease-in-out forwards; }
.leaf.back-turn .front .shade { animation:bkShadeOut ${TURN}ms ease-in-out forwards; }
@keyframes bkFwd {
  0%   { transform:rotateY(0deg) translateZ(0); }
  12%  { transform:rotateY(-14deg) translateZ(14px) rotateX(1.5deg); }
  50%  { transform:rotateY(-92deg) translateZ(46px) rotateX(2.5deg); }
  88%  { transform:rotateY(-170deg) translateZ(12px) rotateX(1deg); }
  100% { transform:rotateY(-180deg) translateZ(0); }
}
@keyframes bkBack {
  0%   { transform:rotateY(-180deg) translateZ(0); }
  12%  { transform:rotateY(-166deg) translateZ(14px) rotateX(1.5deg); }
  50%  { transform:rotateY(-88deg) translateZ(46px) rotateX(2.5deg); }
  88%  { transform:rotateY(-10deg) translateZ(12px) rotateX(1deg); }
  100% { transform:rotateY(0deg) translateZ(0); }
}
@keyframes bkShadeIn  { from{opacity:0} 50%{opacity:.7} to{opacity:.7} }
@keyframes bkShadeOut { from{opacity:.7} 50%{opacity:.7} to{opacity:0} }

.pg-eyebrow { font-size:10px; letter-spacing:.32em; font-weight:700; color:#7a5a12; text-align:center; }
.pg-orn { display:flex; align-items:center; justify-content:center; gap:10px; color:#7a5a12; font-size:9px; margin:12px 0; }
.pg-orn i { display:block; width:42px; height:1px; background:#7a5a12; }
.pg-title { font-family:'Playfair Display',Georgia,serif; font-weight:800; color:#120d02; text-align:center; font-size:clamp(22px,2.6vw,33px); line-height:1.25; margin:0; }
.pg-title em { display:block; font-weight:600; font-style:italic; font-size:.6em; margin-bottom:4px; }
.pg-center { display:flex; flex-direction:column; justify-content:center; flex:1; }
.pg-h { font-family:'Playfair Display',Georgia,serif; font-size:clamp(15px,1.6vw,19px); font-weight:700; color:#120d02; margin:0 0 10px; }
.pg-p { font-family:'Playfair Display',Georgia,serif; font-size:clamp(12px,1.12vw,13.8px); line-height:1.85; color:#2a2008; margin:0 0 11px; text-align:justify; hyphens:auto; }
.pg-p.cap::first-letter { font-size:2.5em; float:left; line-height:.85; padding:4px 7px 0 0; font-weight:800; color:#7a5a12; }
.pg-campus { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin-top:12px; }
.pg-campus span { font-size:10px; letter-spacing:.14em; font-weight:700; color:#120d02; border:1px solid rgba(18,13,2,.55); padding:5px 9px; border-radius:999px; background:rgba(255,255,255,.28); }
.pg-quote { font-family:'Playfair Display',Georgia,serif; font-style:italic; text-align:center; color:#120d02; font-size:clamp(15px,1.7vw,20px); line-height:1.5; margin:0; }
.pg-list { list-style:none; margin:14px 0 0; padding:0; }
.pg-list li { font-family:'Playfair Display',Georgia,serif; font-weight:700; color:#120d02; font-size:15px; padding:9px 0; border-bottom:1px solid rgba(122,90,18,.35); display:flex; justify-content:space-between; }
.pg-list li span { color:#7a5a12; font-weight:600; font-size:12px; letter-spacing:.14em; }
.pg-num { position:absolute !important; bottom:16px; left:0; right:0; text-align:center; font-size:10px; letter-spacing:.2em; color:#7a5a12; }

/* phones: one spread at a time, stacked, softly fading */
.bk-m { display:none; }
@keyframes bkFade { from{opacity:0; transform:translateY(8px)} to{opacity:1; transform:none} }
@media(max-width:900px){ .excel-card { grid-template-columns:1fr; } }
@media(max-width:620px){
  .bk-wrap { display:none; }
  .bk-m { display:block; animation:bkFade .9s ease both; }
  .bk-m .page { height:auto; min-height:0; padding-bottom:42px; }
  .bk-m .page.l { border-radius:4px 4px 0 0; } .bk-m .page.r { border-radius:0 0 4px 4px; }
  .bk-m .page.l::after { top:auto; bottom:0; left:0; right:0; width:auto; height:12%; background:linear-gradient(180deg,transparent,rgba(90,62,10,.3)); }
  .bk-m .page.r::after { top:0; bottom:auto; left:0; right:0; width:auto; height:12%; background:linear-gradient(0deg,transparent,rgba(90,62,10,.3)); }
  .bk-cover { padding:12px; }
}
@media (prefers-reduced-motion: reduce){ .led, .led-frame, .led::before, .led-frame::before, .bk-cover::after, .leaf, .leaf .shade, .bk-m { animation:none !important; } }
`;

/* ---- page contents ---- */
const Page = ({ side, children, num }: { side: "l" | "r"; children: React.ReactNode; num: string }) => (
  <div className={`page ${side}`}><i className="pg-frame" />{children}<div className="pg-num">— {num} —</div></div>
);

const L1 = () => (
  <Page side="l" num="I"><div className="pg-center">
    <div className="pg-eyebrow">ETHIO ROOTS</div>
    <div className="pg-orn"><i />◆<i /></div>
    <h2 className="pg-title"><em>A LEGACY OF LEARNING AND LEADERSHIP</em>Center of Educational Excellence</h2>
    <div className="pg-orn"><i />◆<i /></div>
    <div className="pg-campus"><span>AYAT SQUARE</span><span>BOLE BULBULA REFENTI</span><span>BOLE BULBULLA MARIAM BRANCHES</span></div>
  </div></Page>
);
const R1 = () => (
  <Page side="r" num="II"><div className="pg-center">
    <h3 className="pg-h">The Ethio Roots Journey</h3>
    <p className="pg-p cap">At Ethio Roots, learning is a journey built on curiosity, confidence and a strong foundation for every child.</p>
    <p className="pg-p">We bring together dedicated educators, supportive families and a welcoming community to help learners discover their abilities.</p>
    <p className="pg-p">Our commitment is to academic excellence, good character and the limitless potential of every student.</p>
  </div></Page>
);
const L2 = () => (
  <Page side="l" num="III"><div className="pg-center">
    <div className="pg-eyebrow">ETHIO ROOTS</div>
    <div className="pg-orn"><i />◆<i /></div>
    <h3 className="pg-title" style={{ fontSize: "clamp(20px,2.3vw,28px)" }}>THREE CAMPUSES</h3>
    <ul className="pg-list">
      <li>AYAT SQUARE <span>◆</span></li>
      <li>BOLE BULBULA REFENTI <span>◆</span></li>
      <li>BOLE BULBULLA MARIAM BRANCHES <span>◆</span></li>
    </ul>
  </div></Page>
);
const R2 = () => (
  <Page side="r" num="IV"><div className="pg-center">
    <div className="pg-orn" style={{ marginTop: 0 }}><i />◆<i /></div>
    <p className="pg-quote">“Building confident learners and shaping tomorrow’s leaders.”</p>
    <div className="pg-orn"><i />◆<i /></div>
    <p className="pg-p" style={{ textAlign: "center" }}>A community committed to academic excellence, character and the limitless potential of every child.</p>
    <div className="pg-eyebrow" style={{ marginTop: 8 }}>ETHIO ROOTS</div>
  </div></Page>
);

type Phase = "one" | "fwd" | "two" | "back";

export default function AchievementCard() {
  const { t } = useLang();
  const [phase, setPhase] = useState<Phase>("one");
  const [hover, setHover] = useState(false); // mouse on the book = stay on this page so it can be read

  // click: turn to the next page (only when the book is resting)
  const turn = () => setPhase((p) => (p === "one" ? "fwd" : p === "two" ? "back" : p));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (hover && (phase === "one" || phase === "two")) return;
    const wait = phase === "one" ? FIRST_HOLD : phase === "two" ? SECOND_HOLD : TURN;
    const next: Phase = phase === "one" ? "fwd" : phase === "fwd" ? "two" : phase === "two" ? "back" : "one";
    const t = setTimeout(() => setPhase(next), wait);
    return () => clearTimeout(t);
  }, [phase, hover]);

  const leaf = phase === "fwd" ? "fwd" : phase === "back" ? "back-turn" : phase === "two" ? "done" : "";
  const second = phase === "two" || phase === "fwd";

  return (
    <section className="excel-section" id="achieving-excellence">
      <style>{ACHIEVEMENT_CSS}</style>
      <div className="excel-card led">
        <div className="excel-photo"><div className="led-frame"><img className="bgimg" src="/E21.jpg" alt="" aria-hidden="true" /><img className="fgimg" src="/E21.jpg" alt="Center of educational excellence" loading="lazy" /></div></div>
        <div className="excel-stage">
          <div className="bk-cover">
            {/* desktop / tablet: the page really turns */}
            <div className="bk-wrap" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={turn} role="button" aria-label={t.turnLabel}>
              <div className="bk-floor" />
              <div className="book">
                <div className="cell"><L1 /><div className="ghost"><L2 /></div></div>
                <div className="cell"><R2 /><div className="ghost"><R1 /></div></div>
                <div className={`leaf ${leaf}`}>
                  <div className="face front"><R1 /><div className="shade" /></div>
                  <div className="face back"><L2 /><div className="shade" /></div>
                </div>
              </div>
              <div className="bk-hint">{t.turnHint}</div>
            </div>
            {/* phones: the spread softly changes */}
            <div className="bk-m" key={second ? "s2" : "s1"} onClick={() => setPhase(second ? "one" : "two")}>
              {second ? <><L2 /><R2 /></> : <><L1 /><R1 /></>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
 
