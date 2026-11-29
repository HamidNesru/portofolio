// "Always Achieving Excellence" card — shown on the public home page above the Digital Library.
// Image: put boss.jpg in client/public (it is served as /boss.jpg).
const ACHIEVEMENT_CSS = `
.excel-section { padding:64px clamp(18px,5vw,76px) 56px; background:linear-gradient(180deg,#080909,#0d0f0e); }
.excel-card { position:relative; display:grid; grid-template-columns:minmax(260px,420px) 1fr; max-width:1120px; margin:0 auto; overflow:hidden;
  border:1px solid rgba(217,180,91,.48); border-radius:18px; background:linear-gradient(135deg,rgba(217,180,91,.12),rgba(255,255,255,.015));
  box-shadow:0 24px 80px rgba(0,0,0,.55),0 0 45px rgba(217,180,91,.08); }
.excel-photo { position:relative; background:#050606; display:flex; align-items:center; justify-content:center; }
.excel-photo img { display:block; width:100%; height:auto; max-height:560px; object-fit:contain; }
.excel-body { position:relative; display:flex; align-items:center; justify-content:center; text-align:center; padding:clamp(34px,4.5vw,64px); overflow:hidden;
  background:
    repeating-linear-gradient(115deg,rgba(255,255,255,.05) 0 1px,transparent 1px 5px),
    linear-gradient(135deg,#8a6a22 0%,#caa13f 18%,#f6e3a1 34%,#d9b45b 50%,#a47a2a 68%,#e9cd7e 84%,#9c7326 100%); }
.excel-body::before { content:""; position:absolute; inset:16px; border:1px solid rgba(20,14,2,.75); pointer-events:none; }
.excel-body::after { content:""; position:absolute; inset:23px; border:1px solid rgba(20,14,2,.32); pointer-events:none; }
.excel-corner { position:absolute; width:20px; height:20px; border:2px solid #120d02; z-index:2; }
.excel-corner.tl { top:12px; left:12px; border-right:0; border-bottom:0; } .excel-corner.tr { top:12px; right:12px; border-left:0; border-bottom:0; }
.excel-corner.bl { bottom:12px; left:12px; border-right:0; border-top:0; } .excel-corner.br { bottom:12px; right:12px; border-left:0; border-top:0; }
.excel-inner { position:relative; z-index:3; max-width:420px; }
.excel-orn { display:flex; align-items:center; justify-content:center; gap:12px; color:#120d02; font-size:10px; letter-spacing:.4em; font-weight:700; }
.excel-orn i { display:block; width:46px; height:1px; background:#120d02; }
.excel-title { font-family:'Playfair Display',Georgia,serif; font-weight:700; color:#0c0802; font-size:clamp(24px,3.1vw,40px); line-height:1.28; margin:20px 0; text-shadow:0 1px 0 rgba(255,244,200,.55); }
.excel-title em { display:block; font-style:italic; font-weight:600; font-size:.62em; letter-spacing:.04em; }
@media(max-width:800px) { .excel-card { grid-template-columns:1fr; } }
`;

export default function AchievementCard() {
  return (
    <section className="excel-section" id="achieving-excellence">
      <style>{ACHIEVEMENT_CSS}</style>
      <div className="excel-card">
        <div className="excel-photo"><img src="/boss.jpg" alt="Center of educational excellence" loading="lazy" /></div>
        <div className="excel-body">
          <i className="excel-corner tl"/><i className="excel-corner tr"/><i className="excel-corner bl"/><i className="excel-corner br"/>
          <div className="excel-inner">
            <div className="excel-orn"><i/>◆<i/></div>
            <h2 className="excel-title"><em>Recognized as a</em>Center of Educational Excellence</h2>
            <div className="excel-orn"><i/>◆<i/></div>
          </div>
        </div>
      </div>
    </section>
  );
}
