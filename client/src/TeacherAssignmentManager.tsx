import React, { useMemo, useState } from "react";
import { Check, Save } from "lucide-react";
import { supabase } from "./supabase";

type Teacher = { id: string; full_name?: string | null; email?: string | null };
type Section = { id: string; grade: number; section_name: string; academic_year_id: string };
type Subject = { id: string; name: string; grade: number };
type Props = { teachers: Teacher[]; sections: Section[]; subjects: Subject[]; onSaved: () => void };
const control: React.CSSProperties = { width: "100%", background: "#0b0d0c", color: "#f1e6c8", border: "1px solid #454236", borderRadius: 7, padding: 10, fontSize: 12 };
const action: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 7, border: "1px solid rgba(217,180,91,.45)", borderRadius: 7, padding: "11px 15px", background: "linear-gradient(110deg,#f2d98d,#c49a43 60%,#936b24)", color: "#171208", fontWeight: 800, fontSize: 10, cursor: "pointer" };

export default function TeacherAssignmentManager({ teachers, sections, subjects, onSaved }: Props) {
  const [teacherId, setTeacherId] = useState("");
  const [grade, setGrade] = useState("9");
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const gradeSections = useMemo(() => sections.filter(s => s.grade === Number(grade)), [sections, grade]);
  const gradeSubjects = useMemo(() => subjects.filter(s => s.grade === Number(grade)), [subjects, grade]);
  const toggle = (id: string, list: string[], set: (v: string[]) => void) => set(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return setError("Supabase is not configured.");
    if (!teacherId || !sectionIds.length || !subjectIds.length) return setError("Choose one teacher, at least one section and at least one subject.");
    setBusy(true); setError(""); setMessage("");
    try {
      const pairs = sectionIds.flatMap(section_id => subjectIds.map(subject_id => ({ teacher_id: teacherId, section_id, subject_id, is_active: true })));
      const { data: existing, error: readError } = await supabase.from("school_teacher_assignments").select("id,section_id,subject_id,is_active").eq("teacher_id", teacherId).in("section_id", sectionIds).in("subject_id", subjectIds);
      if (readError) throw readError;
      const existingPairs = new Set((existing || []).map((x: any) => `${x.section_id}:${x.subject_id}`));
      const toInsert = pairs.filter(p => !existingPairs.has(`${p.section_id}:${p.subject_id}`));
      const toReactivate = (existing || []).filter((x: any) => !x.is_active);
      if (toInsert.length) {
        const { error: insertError } = await supabase.from("school_teacher_assignments").insert(toInsert);
        if (insertError) throw insertError;
      }
      if (toReactivate.length) {
        const { error: updateError } = await supabase.from("school_teacher_assignments").update({ is_active: true }).in("id", toReactivate.map((x: any) => x.id));
        if (updateError) throw updateError;
      }
      setMessage(`${pairs.length} teacher class-subject combination(s) processed successfully.`);
      setSectionIds([]); setSubjectIds([]); onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save teacher assignments."); }
    finally { setBusy(false); }
  };

  return <section style={{ border: "1px solid rgba(217,180,91,.24)", borderRadius: 12, padding: 20, background: "linear-gradient(145deg,#151714,#101210)", color: "#f2eee3" }}>
    <h3 style={{ margin: "0 0 7px", color: "#ead18c", fontFamily: "Georgia,serif", fontSize: 22 }}>Assign Multiple Classes & Subjects</h3>
    <p style={{ margin: "0 0 17px", color: "#92948d", fontSize: 11, lineHeight: 1.7 }}>Select one teacher, then choose multiple sections and multiple subjects. The system creates every selected section-subject combination for that teacher.</p>
    <form onSubmit={save} style={{ display: "grid", gap: 15 }}>
      <div><label style={{ display: "block", marginBottom: 7, color: "#c4bda9", fontSize: 10, fontWeight: 800 }}>TEACHER ACCOUNT</label><select required value={teacherId} onChange={e => setTeacherId(e.target.value)} style={control}><option value="">Select teacher</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.full_name || t.email || t.id}</option>)}</select></div>
      <div><label style={{ display: "block", marginBottom: 7, color: "#c4bda9", fontSize: 10, fontWeight: 800 }}>GRADE LEVEL</label><select value={grade} onChange={e => { setGrade(e.target.value); setSectionIds([]); setSubjectIds([]); }} style={{ ...control, maxWidth: 220 }}>{Array.from({ length: 12 }, (_, i) => i + 1).map(g => <option key={g} value={g}>Grade {g}</option>)}</select></div>
      <div><div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}><label style={{ color: "#c4bda9", fontSize: 10, fontWeight: 800 }}>SELECT SECTIONS</label><button type="button" onClick={() => setSectionIds(sectionIds.length === gradeSections.length ? [] : gradeSections.map(s => s.id))} style={{ background: "none", border: 0, color: "#d9b45b", fontSize: 10, cursor: "pointer" }}>{sectionIds.length === gradeSections.length ? "CLEAR ALL" : "SELECT ALL"}</button></div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{gradeSections.map(s => <label key={s.id} style={{ display: "inline-flex", gap: 7, alignItems: "center", padding: "9px 12px", border: `1px solid ${sectionIds.includes(s.id) ? "#d9b45b" : "#393a33"}`, borderRadius: 7, background: sectionIds.includes(s.id) ? "#4b3b1b55" : "#0c0e0d", fontSize: 11 }}><input type="checkbox" checked={sectionIds.includes(s.id)} onChange={() => toggle(s.id, sectionIds, setSectionIds)}/>{s.section_name}</label>)}</div></div>
      <div><div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}><label style={{ color: "#c4bda9", fontSize: 10, fontWeight: 800 }}>SELECT SUBJECTS</label><button type="button" onClick={() => setSubjectIds(subjectIds.length === gradeSubjects.length ? [] : gradeSubjects.map(s => s.id))} style={{ background: "none", border: 0, color: "#d9b45b", fontSize: 10, cursor: "pointer" }}>{subjectIds.length === gradeSubjects.length ? "CLEAR ALL" : "SELECT ALL"}</button></div><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 8 }}>{gradeSubjects.map(s => <label key={s.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", border: `1px solid ${subjectIds.includes(s.id) ? "#d9b45b" : "#393a33"}`, borderRadius: 7, background: subjectIds.includes(s.id) ? "#4b3b1b55" : "#0c0e0d", fontSize: 11 }}><input type="checkbox" checked={subjectIds.includes(s.id)} onChange={() => toggle(s.id, subjectIds, setSubjectIds)}/>{s.name}</label>)}</div></div>
      <div style={{ color: "#a7a397", fontSize: 10 }}>Selected: {sectionIds.length} section(s) × {subjectIds.length} subject(s) = {sectionIds.length * subjectIds.length} assignments.</div>
      <div><button disabled={busy} style={action}><Save size={14}/>{busy ? "SAVING ASSIGNMENTS…" : "SAVE ALL ASSIGNMENTS"}</button></div>
      {message && <div style={{ color: "#a9e6bd", fontSize: 12 }}><Check size={14} style={{ verticalAlign: "middle", marginRight: 6 }}/>{message}</div>}{error && <div style={{ color: "#ffb3a9", fontSize: 12 }}>{error}</div>}
    </form>
  </section>;
}

