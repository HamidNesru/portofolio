import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Bell, Megaphone, MessageCircle, Send, Phone, MapPin, Instagram, Facebook, Plus, X, RefreshCw } from "lucide-react";

type SchoolProfile = { id: string; email: string; full_name: string; role: string };
type Announcement = {
  id: string; title: string; content: string;
  priority: "normal" | "important" | "urgent";
  created_at: string; is_published: boolean;
};
type ParentMessage = {
  id: string; sender_name: string; sender_email: string;
  subject: string; message: string; created_at: string;
  status: "new" | "read" | "replied";
};
type Props = {
  mode: "landing" | "member" | "admin";
  profile?: SchoolProfile | null;
  onRequestLogin?: () => void;
};

const prettyDate = (value: string) => new Date(value).toLocaleDateString(undefined, {
  year: "numeric", month: "long", day: "numeric"
});

export default function SchoolCommunication({ mode, profile = null, onRequestLogin }: Props) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [messages, setMessages] = useState<ParentMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<"normal" | "important" | "urgent">("normal");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!supabase || mode === "landing") return;
    setLoading(true);
    setNotice("");
    try {
      const { data: announcementRows, error: announcementError } = await supabase
        .from("school_announcements").select("*").eq("is_published", true)
        .order("created_at", { ascending: false });
      if (announcementError) throw announcementError;
      setAnnouncements((announcementRows || []) as Announcement[]);

      if (mode === "admin") {
        const { data: allAnnouncements, error: allError } = await supabase
          .from("school_announcements").select("*").order("created_at", { ascending: false });
        if (allError) throw allError;
        setAnnouncements((allAnnouncements || []) as Announcement[]);
        const { data: inbox, error: inboxError } = await supabase
          .from("school_parent_messages").select("*").order("created_at", { ascending: false });
        if (inboxError) throw inboxError;
        setMessages((inbox || []) as ParentMessage[]);
      }
    } catch (err: any) {
      setNotice(err?.message || "Unable to load school communications.");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void load();
    const client = supabase;
    if (mode === "landing" || !client) return;
    const channel = client.channel(`pya-comms-${mode}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "school_announcements" }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "school_parent_messages" }, () => {
        if (mode === "admin") void load();
      }).subscribe();
    return () => { void client.removeChannel(channel); };
  }, [load, mode]);

  const publish = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !profile || !title.trim() || !body.trim()) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.from("school_announcements").insert({
      title: title.trim(), content: body.trim(), priority, is_published: true, created_by: profile.id
    });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setTitle(""); setBody(""); setPriority("normal");
    setNotice("Official announcement published.");
    await load();
  };

  const setPublished = async (item: Announcement) => {
    if (!supabase) return;
    const { error } = await supabase.from("school_announcements")
      .update({ is_published: !item.is_published }).eq("id", item.id);
    if (error) setNotice(error.message); else await load();
  };

  const removeAnnouncement = async (id: string) => {
    if (!supabase || !window.confirm("Delete this announcement permanently?")) return;
    const { error } = await supabase.from("school_announcements").delete().eq("id", id);
    if (error) setNotice(error.message); else await load();
  };

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !profile || profile.role !== "parent") return;
    if (!subject.trim() || !message.trim()) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.from("school_parent_messages").insert({
      sender_id: profile.id, sender_name: profile.full_name || profile.email,
      sender_email: profile.email, subject: subject.trim(), message: message.trim(), status: "new"
    });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setSubject(""); setMessage("");
    setNotice("Your private message has been delivered to the school administration.");
  };

  const updateMessage = async (id: string, status: ParentMessage["status"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("school_parent_messages").update({ status }).eq("id", id);
    if (error) setNotice(error.message); else await load();
  };

  const ContactCard = () => (
    <section className="pya-comms-contact">
      <div className="pya-comms-contact-brand">
        <div className="pya-comms-kicker">WE ARE HERE TO HELP</div>
        <h3>Contact the Academy</h3>
        <p>Prestigious Youth Academy</p>
        <div className="pya-comms-socials">
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={19}/></a>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={19}/></a>
          <a href="https://x.com/" target="_blank" rel="noreferrer" aria-label="X"><span className="pya-x-logo">𝕏</span></a>
        </div>
      </div>
      <div className="pya-comms-contact-detail"><MapPin size={20}/><div><strong>Visit Us</strong><span>Bole to Bole, Michael Road, around Rwanda Embassy, Addis Ababa, Ethiopia</span></div></div>
      <div className="pya-comms-contact-detail"><Phone size={20}/><div><strong>Call the Academy</strong><a href="tel:+251911236691">+251 911 236 691</a></div></div>
    </section>
  );

  return (
    <section className={`pya-comms pya-comms-${mode}`}>
      <style>{`
        .pya-comms{--pc-gold:#d9b45b;--pc-line:rgba(217,180,91,.24);color:#f4f0e5}
        .pya-comms *{box-sizing:border-box}
        .pya-comms-heading{text-align:center;max-width:760px;margin:0 auto 27px}
        .pya-comms-kicker{font-size:9px;letter-spacing:3px;font-weight:800;color:var(--pc-gold)}
        .pya-comms-title{font:700 clamp(27px,4vw,40px)/1.15 'Playfair Display',Georgia,serif;color:#fff;margin:10px 0}
        .pya-comms-title span{color:var(--pc-gold)}
        .pya-comms-intro{color:#aaa99f;font-size:12px;line-height:1.9;margin:0}
        .pya-comms-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
        .pya-comms-card{position:relative;overflow:hidden;padding:25px;border:1px solid var(--pc-line);background:linear-gradient(145deg,#191b17,#0c0e0d);box-shadow:0 18px 45px #0006}
        .pya-comms-card:before{content:"";position:absolute;inset:0 auto 0 0;width:2px;background:linear-gradient(transparent,var(--pc-gold),transparent)}
        .pya-comms-card-head{display:flex;align-items:center;gap:13px;margin-bottom:18px}
        .pya-comms-icon{width:43px;height:43px;display:grid;place-items:center;color:var(--pc-gold);border:1px solid var(--pc-line);background:#d9b45b10;flex-shrink:0}
        .pya-comms-card h3{font:700 21px 'Playfair Display',Georgia,serif;color:#f4e5bd;margin:0 0 5px}
        .pya-comms-muted{font-size:11px;line-height:1.7;color:#999a92}
        .pya-comms-item{padding:15px 0;border-top:1px solid #ffffff14}
        .pya-comms-item:first-child{border-top:0}
        .pya-comms-item h4{margin:0;color:#fff;font-size:13px}
        .pya-comms-item p{white-space:pre-wrap;color:#c3c0b7;font-size:12px;line-height:1.8;margin:8px 0 0}
        .pya-comms-meta{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:10px;color:#85867e;font-size:9px}
        .pya-comms-tag{border:1px solid var(--pc-line);color:#e4c77d;padding:4px 7px;font-size:8px;text-transform:uppercase;letter-spacing:1px}
        .pya-comms-tag.urgent{border-color:#87483f;color:#ff9d8b}
        .pya-comms-tag.important{color:#f4d58e}
        .pya-comms-field{width:100%;padding:12px 13px;background:#090b0a;border:1px solid #ffffff25;color:#f7f2e7;font-size:12px;outline:none;border-radius:0}
        .pya-comms-field:focus{border-color:var(--pc-gold)}
        .pya-comms-form{display:grid;gap:11px}
        .pya-comms-form textarea{min-height:120px;resize:vertical}
        .pya-comms-btn{border:1px solid #edcf7e;background:linear-gradient(110deg,#f2d98d,#bd9340);color:#17130a;padding:12px 16px;font-size:10px;font-weight:900;letter-spacing:1.2px}
        .pya-comms-btn:disabled{opacity:.55}
        .pya-comms-outline{border:1px solid var(--pc-line);background:transparent;color:#e6c979;padding:7px 10px;font-size:10px;cursor:pointer}
        .pya-comms-notice{padding:11px 13px;border:1px solid var(--pc-line);background:#d9b45b10;color:#e8d6a4;font-size:11px;line-height:1.7;margin:12px 0}
        .pya-comms-contact{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:22px;align-items:center;margin-top:24px;padding:26px;border:1px solid var(--pc-line);background:linear-gradient(110deg,#191b17,#090b0a)}
        .pya-comms-contact h3{font:700 24px 'Playfair Display',Georgia,serif;color:#f4e5bd;margin:8px 0}
        .pya-comms-contact-brand p{font-size:11px;color:#98988f;margin:0}
        .pya-comms-socials{display:flex;gap:9px;margin-top:15px}
        .pya-comms-socials a{width:39px;height:39px;display:grid;place-items:center;border:1px solid var(--pc-line);color:var(--pc-gold);text-decoration:none;background:#d9b45b0c}
        .pya-comms-socials a:hover{background:var(--pc-gold);color:#111}
        .pya-x-logo{font-size:19px;font-weight:900}
        .pya-comms-contact-detail{display:flex;gap:12px;align-items:flex-start;color:var(--pc-gold)}
        .pya-comms-contact-detail div{display:grid;gap:6px}
        .pya-comms-contact-detail strong{font-size:11px;color:#f2e3bd}
        .pya-comms-contact-detail span,.pya-comms-contact-detail a{font-size:11px;line-height:1.8;color:#c5c1b6;text-decoration:none}
        .pya-comms-inbox{display:grid;gap:12px}
        .pya-comms-message{padding:14px;border:1px solid #ffffff18;background:#090b0a}
        .pya-comms-message h4{margin:0;color:#f4e5bd;font-size:13px}
        .pya-comms-message p{font-size:12px;line-height:1.8;color:#c7c3b8;white-space:pre-wrap}
        .pya-comms-actions{display:flex;gap:7px;flex-wrap:wrap}
        @media(max-width:760px){.pya-comms-grid{grid-template-columns:1fr}.pya-comms-contact{grid-template-columns:1fr}.pya-comms-card{padding:19px}}
      `}</style>

      {mode === "landing" ? (
        <>
          <div className="pya-comms-heading">
            <div className="pya-comms-kicker">OFFICIAL SCHOOL COMMUNICATION</div>
            <h2 className="pya-comms-title">The Academy <span>Information Desk</span></h2>
            <p className="pya-comms-intro">Stay connected with official school announcements and communicate directly with the administration.</p>
          </div>
          <div className="pya-comms-grid">
            <article className="pya-comms-card">
              <div className="pya-comms-card-head"><div className="pya-comms-icon"><Megaphone size={21}/></div><div><h3>Official Announcements</h3><div className="pya-comms-muted">Important notices from the school administration</div></div></div>
              <p className="pya-comms-muted">Parents and teachers can sign in to read the latest official announcements, school notices and important updates.</p>
              <button className="pya-comms-btn" style={{marginTop:18}} onClick={onRequestLogin}>SIGN IN TO VIEW ANNOUNCEMENTS</button>
            </article>
            <article className="pya-comms-card">
              <div className="pya-comms-card-head"><div className="pya-comms-icon"><MessageCircle size={21}/></div><div><h3>Direct Message</h3><div className="pya-comms-muted">A private line to the school administration</div></div></div>
              <p className="pya-comms-muted">Parents can send private questions or messages to the administration through their secure parent portal.</p>
              <button className="pya-comms-btn" style={{marginTop:18}} onClick={onRequestLogin}>PARENT PORTAL SIGN IN</button>
            </article>
          </div>
          <ContactCard/>
        </>
      ) : (
        <>
          <div className="pya-comms-heading">
            <div className="pya-comms-kicker">{mode === "admin" ? "ADMINISTRATION CONTROL" : "PARENT & TEACHER PORTAL"}</div>
            <h2 className="pya-comms-title">{mode === "admin" ? <>School <span>Communications</span></> : <>Official <span>Announcements</span></>}</h2>
            <p className="pya-comms-intro">{mode === "admin" ? "Publish official notices and manage private messages from parents." : "Read the latest official notices published by Prestigious Youth Academy."}</p>
          </div>
          {notice && <div className="pya-comms-notice">{notice}</div>}
          {mode === "admin" ? (
            <div className="pya-comms-grid">
              <article className="pya-comms-card">
                <div className="pya-comms-card-head"><div className="pya-comms-icon"><Plus size={21}/></div><div><h3>Publish Announcement</h3><div className="pya-comms-muted">Visible to signed-in parents and teachers</div></div></div>
                <form className="pya-comms-form" onSubmit={publish}>
                  <input className="pya-comms-field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Announcement title" required/>
                  <select className="pya-comms-field" value={priority} onChange={e=>setPriority(e.target.value as typeof priority)}><option value="normal">Normal priority</option><option value="important">Important</option><option value="urgent">Urgent</option></select>
                  <textarea className="pya-comms-field" value={body} onChange={e=>setBody(e.target.value)} placeholder="Write the official announcement..." required/>
                  <button className="pya-comms-btn" disabled={busy}>{busy ? "PUBLISHING..." : "PUBLISH ANNOUNCEMENT"}</button>
                </form>
                <div style={{marginTop:22}}><h3 style={{fontSize:17}}>Announcement History</h3>
                  {loading ? <p className="pya-comms-muted">Loading...</p> : announcements.map(item=><div className="pya-comms-item" key={item.id}>
                    <div style={{display:"flex",justifyContent:"space-between",gap:8}}><h4>{item.title}</h4><span className={`pya-comms-tag ${item.priority}`}>{item.priority}</span></div>
                    <p>{item.content}</p><div className="pya-comms-meta"><span>{item.is_published ? "Published" : "Hidden"} • {prettyDate(item.created_at)}</span><span style={{display:"flex",gap:6}}><button className="pya-comms-outline" onClick={()=>void setPublished(item)}>{item.is_published ? "Hide" : "Publish"}</button><button className="pya-comms-outline" onClick={()=>void removeAnnouncement(item.id)}><X size={12}/></button></span></div>
                  </div>)}
                </div>
              </article>
              <article className="pya-comms-card">
                <div className="pya-comms-card-head"><div className="pya-comms-icon"><MessageCircle size={21}/></div><div><h3>Parent Message Inbox</h3><div className="pya-comms-muted">{messages.filter(m=>m.status==="new").length} new message(s)</div></div></div>
                {loading ? <p className="pya-comms-muted">Loading inbox...</p> : messages.length ? <div className="pya-comms-inbox">{messages.map(item=><div className="pya-comms-message" key={item.id}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:8}}><h4>{item.subject}</h4><span className="pya-comms-tag">{item.status}</span></div>
                  <div className="pya-comms-muted">{item.sender_name} • {item.sender_email} • {prettyDate(item.created_at)}</div>
                  <p>{item.message}</p>
                  <div className="pya-comms-actions"><button className="pya-comms-outline" onClick={()=>void updateMessage(item.id,"read")}>Mark read</button><button className="pya-comms-outline" onClick={()=>void updateMessage(item.id,"replied")}>Mark replied</button><a className="pya-comms-outline" style={{textDecoration:"none"}} href={`mailto:${encodeURIComponent(item.sender_email)}?subject=${encodeURIComponent("Re: "+item.subject)}`}>Reply by email</a></div>
                </div>)}</div> : <p className="pya-comms-muted">No parent messages received yet.</p>}
                <button className="pya-comms-outline" style={{marginTop:14}} onClick={()=>void load()}><RefreshCw size={12} style={{display:"inline",marginRight:6}}/>Refresh inbox</button>
              </article>
            </div>
          ) : (
            <>
              <div className="pya-comms-card">
                <div className="pya-comms-card-head"><div className="pya-comms-icon"><Bell size={21}/></div><div><h3>Latest School Notices</h3><div className="pya-comms-muted">Official updates from the administration</div></div></div>
                {loading ? <p className="pya-comms-muted">Loading announcements...</p> : announcements.length ? announcements.map(item=><div className="pya-comms-item" key={item.id}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:8}}><h4>{item.title}</h4><span className={`pya-comms-tag ${item.priority}`}>{item.priority}</span></div>
                  <p>{item.content}</p><div className="pya-comms-meta"><span>{prettyDate(item.created_at)}</span><span>PRESTIGIOUS YOUTH ACADEMY</span></div>
                </div>) : <p className="pya-comms-muted">There are no announcements at the moment. Please check again later.</p>}
              </div>
              {profile?.role === "parent" && <div className="pya-comms-card" style={{marginTop:18}}>
                <div className="pya-comms-card-head"><div className="pya-comms-icon"><MessageCircle size={21}/></div><div><h3>Message the Administration</h3><div className="pya-comms-muted">Your message will be delivered privately to the school office</div></div></div>
                <form className="pya-comms-form" onSubmit={sendMessage}>
                  <input className="pya-comms-field" value={profile.full_name || ""} readOnly aria-label="Parent name"/>
                  <input className="pya-comms-field" value={profile.email} readOnly aria-label="Parent email"/>
                  <input className="pya-comms-field" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Message subject" required/>
                  <textarea className="pya-comms-field" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your message..." required/>
                  <button className="pya-comms-btn" disabled={busy}>{busy ? "SENDING..." : <><Send size={13} style={{display:"inline",marginRight:7}}/>SEND PRIVATE MESSAGE</>}</button>
                </form>
              </div>}
              <ContactCard/>
            </>
          )}
        </>
      )}
    </section>
  );
}

