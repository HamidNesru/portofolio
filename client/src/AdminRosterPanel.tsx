import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Printer, RefreshCw, CheckCircle2, Clock3, AlertCircle } from "lucide-react";
import { supabase } from "./supabase";

type Section = { id: string; grade: number; section_name: string; academic_year_id: string };
type Subject = { id: string; name: string; grade: number };
type Student = { id: string; first_name: string; middle_name: string | null; last_name: string; admission_number: string | null };
type Assignment = { section_id: string; subject_id: string; section?: Section; subject?: Subject };
type Result = { id: string; student_id: string; section_id: string; subject_id: string; assessment_name: string; score: number; max_score: number; status: string };
const ASSESSMENTS = ["Worksheet 1", "Test 1", "Worksheet 2", "Test 2", "Worksheet 3", "Mid Exam", "Worksheet 4", "Final Exam"];
const gold = "#e4c477";
const panel: React.CSSProperties = { background: "linear-gradient(145deg,#151714,#101210)", border: "1px solid rgba(217,180,91,.22)", borderRadius: 12, padding: 20, color: "#f3eddf" };

export default function AdminRosterPanel({ academicYearId }: { academicYearId: string }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [studentsBySection, setStudentsBySection] = useState<Record<string, Student[]>>({});
  const [results, setResults] = useState<Result[]>([]);
  const [grade, setGrade] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) { setError("Supabase is not configured."); setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [sectionRes, assignmentRes, resultRes] = await Promise.all([
        supabase.from("school_sections").select("id,grade,section_name,academic_year_id").eq("academic_year_id", academicYearId).order("grade").order("section_name"),
        supabase.from("school_teacher_assignments").select("section_id,subject_id,section:school_sections(id,grade,section_name,academic_year_id),subject:school_subjects(id,name,grade)").eq("is_active", true),
        supabase.from("school_results").select("id,student_id,section_id,subject_id,assessment_name,score,max_score,status").eq("academic_year_id", academicYearId),
      ]);
      for (const r of [sectionRes, assignmentRes, resultRes]) if (r.error) throw r.error;
      const secs = (sectionRes.data || []) as Section[];
      const asgs = ((assignmentRes.data || []) as unknown as Assignment[]).filter(a => a.section && a.subject && a.section.academic_year_id === academicYearId);
      setSections(secs); setAssignments(asgs); setResults((resultRes.data || []) as Result[]);
      const enrollRes = await supabase.from("school_enrollments").select("section_id,student:school_students(id,first_name,middle_name,last_name,admission_number)").eq("academic_year_id", academicYearId);
      if (enrollRes.error) throw enrollRes.error;
      const grouped: Record<string, Student[]> = {};
      for (const row of (enrollRes.data || []) as any[]) {
        if (!row.student) continue;
        (grouped[row.section_id] ||= []).push(row.student as Student);
      }
      for (const key of Object.keys(grouped)) grouped[key].sort((a,b) => `${a.last_name}${a.first_name}`.localeCompare(`${b.last_name}${b.first_name}`));
      setStudentsBySection(grouped);
      if (secs.length && !secs.some(s => s.grade === grade)) setGrade(secs[0].grade);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load roster records."); }
    finally { setLoading(false); }
  }, [academicYearId]);
  useEffect(() => { void load(); }, [load]);

  const gradeSections = useMemo(() => sections.filter(s => s.grade === grade), [sections, grade]);
  const subjectsFor = (sectionId: string) => assignments.filter(a => a.section_id === sectionId && a.subject).sort((a,b) => (a.subject?.name || "").localeCompare(b.subject?.name || ""));
  const resultFor = (studentId: string, subjectId: string) => results.filter(r => r.student_id === studentId && r.subject_id === subjectId);
  const scoreFor = (studentId: string, subjectId: string) => {
    const rows = resultFor(studentId, subjectId);
    const submitted = ASSESSMENTS.every(name => rows.some(r => r.assessment_name === name && r.status === "submitted"));
    if (!submitted) return null;
    return rows.filter(r => ASSESSMENTS.includes(r.assessment_name)).reduce((sum,r) => sum + Number(r.score || 0), 0);
  };
  const readiness = (section: Section) => {
    const roster = studentsBySection[section.id] || [];
    const subs = subjectsFor(section.id);
    const expected = roster.length * subs.length;
    const complete = roster.reduce((count, st) => count + subs.filter(a => scoreFor(st.id, a.subject_id) !== null).length, 0);
    return { roster: roster.length, subjects: subs.length, expected, complete, ready: expected > 0 && complete === expected };
  };
  const sectionForPrint = (section: Section) => {
    setSelectedSection(section.id);
    setTimeout(() => window.print(), 100);
  };
  const printAll = () => { setSelectedSection(null); setTimeout(() => window.print(), 100); };
  const printable = selectedSection ? sections.filter(s => s.id === selectedSection) : gradeSections;

  return <div style={{ display: "grid", gap: 18, color: "#f3eddf" }}>
    <style>{`@media print { body { background:#fff !important; color:#111 !important; } body * { visibility:hidden !important; } #pya-roster-print, #pya-roster-print * { visibility:visible !important; } #pya-roster-print { display:block !important; position:absolute; inset:0; width:100%; color:#111 !important; background:#fff !important; } .no-print { display:none !important; } .print-roster { page-break-after:always; font-family:Arial,sans-serif; padding:12mm; } .print-roster:last-child { page-break-after:auto; } .print-roster h1,.print-roster h2 { text-align:center; margin:4px 0; } .print-roster table { width:100%; border-collapse:collapse; font-size:9px; min-width:0 !important; } .print-roster th,.print-roster td { border:1px solid #555 !important; color:#111 !important; padding:5px 4px !important; background:#fff !important; text-align:center; } .print-roster th:nth-child(2),.print-roster td:nth-child(2) { text-align:left; } .print-roster .signature { display:flex; justify-content:space-between; margin-top:35px; font-size:10px; } } #pya-roster-print { display:none; }`}</style>
    <section className="no-print" style={panel}>
      <div style={{ color: gold, fontSize: 10, letterSpacing: 2, fontWeight: 800 }}>ACADEMIC RECORDS • ADMINISTRATOR</div>
      <h1 style={{ fontFamily: "Georgia,serif", color: "#f0d68d", margin: "8px 0" }}>Class Roster Generator</h1>
      <p style={{ color: "#a5a59b", fontSize: 12, lineHeight: 1.7, margin: 0 }}>Review teacher submissions by section. Once every assigned subject has all eight assessment components submitted for every enrolled student, print the complete section roster with each subject total out of 100.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 18 }}>
        <label style={{ color: gold, fontSize: 10, fontWeight: 800 }}>SELECT GRADE</label>
        <select value={grade} onChange={e => { setGrade(Number(e.target.value)); setSelectedSection(null); }} style={{ background: "#090b09", color: "#f4dfa0", border: "1px solid #5b4b2b", borderRadius: 7, padding: "10px 13px" }}>{Array.from(new Set(sections.map(s => s.grade))).sort((a,b)=>a-b).map(g => <option key={g} value={g}>Grade {g}</option>)}</select>
        <button onClick={() => void load()} style={{ background: "#171914", color: gold, border: "1px solid #6a572d", borderRadius: 7, padding: "10px 13px", display: "inline-flex", gap: 7, alignItems: "center" }}><RefreshCw size={14}/> Refresh submissions</button>
        <button disabled={!gradeSections.length || !gradeSections.every(s => readiness(s).ready)} onClick={printAll} style={{ marginLeft: "auto", background: "linear-gradient(110deg,#f2d98d,#c49a43)", color: "#171208", border: 0, borderRadius: 7, padding: "11px 16px", fontWeight: 900, opacity: gradeSections.length && gradeSections.every(s => readiness(s).ready) ? 1 : .45, cursor: gradeSections.length && gradeSections.every(s => readiness(s).ready) ? "pointer" : "not-allowed", display: "inline-flex", gap: 8, alignItems: "center" }}><Printer size={15}/> PRINT ALL SECTIONS • GRADE {grade}</button>
      </div>
    </section>
    {error && <div className="no-print" style={{ ...panel, color: "#ffb6ae", borderColor: "#8e3737" }}>{error}</div>}
    {loading ? <div className="no-print" style={panel}>Loading class sections and submitted results…</div> : <div className="no-print" style={{ display: "grid", gap: 12 }}>
      {gradeSections.map(section => {
        const status = readiness(section);
        const subs = subjectsFor(section.id);
        return <section key={section.id} style={{ ...panel, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 15, alignItems: "center" }}>
          <div><div style={{ color: gold, fontSize: 10, letterSpacing: 1.5, fontWeight: 800 }}>GRADE {section.grade} • SECTION {section.section_name}</div><h3 style={{ margin: "7px 0", fontFamily: "Georgia,serif", fontSize: 21 }}>Section {section.section_name} Roster</h3><div style={{ color: "#a4a49a", fontSize: 11 }}>{status.roster} students • {subs.length} assigned subjects • {status.complete}/{status.expected} student-subject results submitted</div><div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 10 }}>{subs.map(a => { const subjectRows = results.filter(r => r.section_id === section.id && r.subject_id === a.subject_id); const done = (studentsBySection[section.id] || []).filter(st => scoreFor(st.id, a.subject_id) !== null).length; return <span key={a.subject_id} style={{ border: "1px solid #51472e", borderRadius: 99, padding: "5px 9px", fontSize: 9, color: done === status.roster && status.roster ? "#a9e6bd" : "#d6bd7d" }}>{a.subject?.name}: {done}/{status.roster} submitted</span>; })}</div></div>
          <div style={{ textAlign: "right" }}><div style={{ color: status.ready ? "#a9e6bd" : "#e7bd73", fontSize: 10, fontWeight: 900, marginBottom: 10, display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>{status.ready ? <CheckCircle2 size={15}/> : <Clock3 size={15}/>} {status.ready ? "READY TO PRINT" : "AWAITING RESULTS"}</div><button disabled={!status.ready} onClick={() => sectionForPrint(section)} style={{ background: status.ready ? "linear-gradient(110deg,#f2d98d,#c49a43)" : "#292a25", color: status.ready ? "#171208" : "#777", border: "1px solid #6a572d", borderRadius: 7, padding: "11px 15px", fontWeight: 900, display: "inline-flex", gap: 7, alignItems: "center", cursor: status.ready ? "pointer" : "not-allowed" }}><Printer size={14}/> PRINT SECTION</button></div>
        </section>;
      })}
      {!gradeSections.length && <section style={panel}>No sections are configured for Grade {grade} in the current academic year.</section>}
    </div>}
    <div id="pya-roster-print">{printable.map(section => {
      const roster = studentsBySection[section.id] || [];
      const subs = subjectsFor(section.id);
      return <div className="print-roster" key={section.id}>
        <h1>PRESTIGIOUS YOUTH ACADEMY</h1><h2>OFFICIAL STUDENT ACADEMIC ROSTER</h2><p style={{ textAlign: "center", fontSize: 11 }}>Academic Year 2026 / 2027 • Grade {section.grade} • Section {section.section_name}</p>
        <table><thead><tr><th>No.</th><th>Student Name</th><th>Admission No.</th>{subs.map(a => <th key={a.subject_id}>{a.subject?.name}<br/>/100</th>)}<th>GRAND TOTAL</th><th>AVERAGE</th></tr></thead>
          <tbody>{roster.map((st,i) => { const scores = subs.map(a => scoreFor(st.id,a.subject_id)); const total = scores.every(v => v !== null) ? (scores as number[]).reduce((a,b)=>a+b,0) : null; const avg = total !== null && subs.length ? total/subs.length : null; return <tr key={st.id}><td>{i+1}</td><td>{`${st.first_name} ${st.middle_name || ""} ${st.last_name}`.replace(/\s+/g," ").trim()}</td><td>{st.admission_number || "—"}</td>{scores.map((v,j)=><td key={j}>{v === null ? "—" : v.toFixed(1)}</td>)}<td>{total === null ? "—" : total.toFixed(1)}</td><td>{avg === null ? "—" : avg.toFixed(1)}</td></tr>; })}</tbody></table>
        <div className="signature"><span>Class Teacher: ____________________</span><span>Academic Director: ____________________</span><span>Date: ______________</span></div>
      </div>;
    })}</div>
  </div>;
}

