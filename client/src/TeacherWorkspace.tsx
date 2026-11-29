import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FilePlus2, LibraryBig, Pencil, Eye, Save, Upload, RefreshCw, GraduationCap } from "lucide-react";
import { supabase } from "./supabase";

type Profile = { id: string; full_name?: string | null; email?: string | null };
type Section = { id: string; grade: number; section_name: string; academic_year_id: string };
type Subject = { id: string; name: string; grade: number };
type Assignment = { id?: string; section_id: string; subject_id: string; section?: Section; subject?: Subject };
type Student = { id: string; first_name: string; middle_name?: string | null; last_name: string; admission_number?: string | null };
type Result = { id: string; student_id: string; assessment_name: string; score: number; max_score: number; teacher_comment?: string | null };

const ASSESSMENTS = [
  { key: "Worksheet 1", label: "Worksheet 1", weight: 5, max: 5 },
  { key: "Test 1", label: "Test 1", weight: 10, max: 10 },
  { key: "Worksheet 2", label: "Worksheet 2", weight: 5, max: 5 },
  { key: "Test 2", label: "Test 2", weight: 10, max: 10 },
  { key: "Worksheet 3", label: "Worksheet 3", weight: 5, max: 5 },
  { key: "Mid Exam", label: "Mid Exam", weight: 20, max: 20 },
  { key: "Worksheet 4", label: "Worksheet 4", weight: 5, max: 5 },
  { key: "Final Exam", label: "Final Exam", weight: 40, max: 40 },
] as const;

const field: React.CSSProperties = { width: "100%", minWidth: 58, background: "#0a0c0b", color: "#f5e8c4", border: "1px solid #454236", borderRadius: 6, padding: "8px 7px", fontSize: 12 };
const button: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, border: "1px solid rgba(217,180,91,.45)", borderRadius: 7, padding: "9px 13px", background: "#171914", color: "#e6c879", fontWeight: 800, fontSize: 10, letterSpacing: .6, cursor: "pointer" };
const goldButton: React.CSSProperties = { ...button, color: "#171208", background: "linear-gradient(110deg,#f2d98d,#c49a43 60%,#936b24)" };

export default function TeacherWorkspace({ profile, onOpenLibrary }: { profile: Profile; onOpenLibrary: () => void }) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [scores, setScores] = useState<Record<string, Record<string, string>>>({});
  const [examOpen, setExamOpen] = useState(false);
  const [examType, setExamType] = useState("Test 1");
  const [examTitle, setExamTitle] = useState("");
  const [examInstructions, setExamInstructions] = useState("");
  const [examFile, setExamFile] = useState<File | null>(null);

  const loadAssignments = useCallback(async () => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { data, error: e } = await supabase.from("school_teacher_assignments")
      .select("id,section_id,subject_id,section:school_sections(id,grade,section_name,academic_year_id),subject:school_subjects(id,name,grade)")
      .eq("teacher_id", profile.id).eq("is_active", true);
    if (e) throw e;
    const mapped = ((data || []) as unknown as Assignment[]).filter(a => a.section && a.subject);
    setAssignments(mapped);
    if (!selected && mapped.length) setSelected(mapped[0]);
  }, [profile.id]);

  const loadClass = useCallback(async (assignment: Assignment) => {
    if (!supabase || !assignment.section) return;
    setLoading(true); setError("");
    try {
      const [studentRes, resultRes] = await Promise.all([
        supabase.from("school_enrollments").select("student_id,student:school_students(id,first_name,middle_name,last_name,admission_number)")
          .eq("section_id", assignment.section_id).eq("academic_year_id", assignment.section.academic_year_id),
        supabase.from("school_results").select("id,student_id,assessment_name,score,max_score,teacher_comment")
          .eq("section_id", assignment.section_id).eq("subject_id", assignment.subject_id)
          .eq("academic_year_id", assignment.section.academic_year_id),
      ]);
      if (studentRes.error) throw studentRes.error;
      if (resultRes.error) throw resultRes.error;
      const enrolled = ((studentRes.data || []) as any[]).map(x => x.student).filter(Boolean) as Student[];
      setStudents(enrolled.slice(0, 40));
      const saved = (resultRes.data || []) as Result[];
      setResults(saved);
      const next: Record<string, Record<string, string>> = {};
      for (const st of enrolled.slice(0, 40)) {
        next[st.id] = {};
        for (const a of ASSESSMENTS) {
          const r = saved.find(x => x.student_id === st.id && x.assessment_name === a.key);
          next[st.id][a.key] = r ? String(r.score) : "";
        }
      }
      setScores(next);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load this class register."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void (async () => { setLoading(true); try { await loadAssignments(); } catch (e) { setError(e instanceof Error ? e.message : "Could not load teacher assignments."); } finally { setLoading(false); } })(); }, [loadAssignments]);
  useEffect(() => { if (selected) void loadClass(selected); }, [selected, loadClass]);

  const rows = useMemo(() => Array.from({ length: 40 }, (_, i) => students[i] || null), [students]);
  const scoreFor = (studentId: string | undefined, key: string) => studentId ? scores[studentId]?.[key] ?? "" : "";

  const saveResults = async (submit = false) => {
    if (!supabase || !selected?.section) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const updates: Array<PromiseLike<any>> = [];
      for (const student of students) {
        for (const a of ASSESSMENTS) {
          const raw = scores[student.id]?.[a.key] ?? "";
          if (submit && raw.trim() === "") throw new Error(`Complete ${a.label} for ${student.first_name} before submitting this subject.`);
          if (raw.trim() === "") continue;
          const score = Number(raw);
          if (!Number.isFinite(score) || score < 0 || score > a.max) throw new Error(`${a.label}: score for ${student.first_name} must be between 0 and ${a.max}.`);
          const existing = results.find(r => r.student_id === student.id && r.assessment_name === a.key);
          const payload = { student_id: student.id, section_id: selected.section_id, subject_id: selected.subject_id, academic_year_id: selected.section.academic_year_id, assessment_name: a.key, score, max_score: a.max, entered_by: profile.id, status: submit ? "submitted" : "draft" };
          updates.push(existing
            ? supabase.from("school_results").update(payload).eq("id", existing.id)
            : supabase.from("school_results").insert(payload));
        }
      }
      if (submit && !students.length) throw new Error("There are no enrolled students in this section.");
      const responses = await Promise.all(updates);
      const failed = responses.find((r: any) => r.error);
      if (failed?.error) throw failed.error;
      setMessage(submit ? "Subject results submitted to the administrator. You can no longer treat this as a draft." : "Results saved successfully as drafts.");
      await loadClass(selected);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save results."); }
    finally { setBusy(false); }
  };

  const submitExam = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !selected?.section || !selected.subject) return;
    if (!examFile || !examTitle.trim()) { setError("Enter an exam title and attach the examination file."); return; }
    if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(examFile.type)) { setError("Exam file must be PDF or DOCX."); return; }
    if (examFile.size > 20 * 1024 * 1024) { setError("Maximum exam file size is 20 MB."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const path = `exams/${profile.id}/${crypto.randomUUID()}-${examFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: uploadError } = await supabase.storage.from("pya-academic-files").upload(path, examFile, { contentType: examFile.type, upsert: false });
      if (uploadError) throw uploadError;
      const title = `${examType} — ${examTitle.trim()}`;
      const { error: insertError } = await supabase.from("pya_exam_submissions").insert({ teacher_id: profile.id, grade: selected.section.grade, subject_id: selected.subject_id, title, instructions: examInstructions.trim() || null, file_path: path, file_name: examFile.name, mime_type: examFile.type, status: "submitted" });
      if (insertError) { await supabase.storage.from("pya-academic-files").remove([path]); throw insertError; }
      setExamOpen(false); setExamTitle(""); setExamInstructions(""); setExamFile(null);
      setMessage("Examination submitted to the administrator for review.");
    } catch (e) { setError(e instanceof Error ? e.message : "Exam submission failed."); }
    finally { setBusy(false); }
  };

  const nameOf = (s: Student | null) => s ? `${s.first_name} ${s.middle_name || ""} ${s.last_name}`.replace(/\s+/g, " ").trim() : "";
  const classLabel = (a: Assignment) => `Grade ${a.section?.grade ?? "—"} • ${a.section?.section_name ?? "Section"}`;

  return <div style={{ color: "#f2eee3", display: "grid", gap: 20 }}>
    <section style={{ padding: "25px clamp(17px,3vw,32px)", border: "1px solid rgba(217,180,91,.28)", borderRadius: 14, background: "radial-gradient(circle at 95% 0%,#5a47201c,transparent 35%),linear-gradient(135deg,#151814,#0d100e)" }}>
      <div style={{ color: "#d9b45b", fontSize: 10, fontWeight: 800, letterSpacing: 3 }}>TEACHER ACADEMIC WORKSPACE</div>
      <h1 style={{ fontFamily: "Georgia,serif", fontSize: "clamp(25px,4vw,36px)", color: "#f1dfad", margin: "10px 0 5px" }}>Welcome, {profile.full_name || profile.email || "Teacher"}</h1>
      <p style={{ color: "#aaa99e", fontSize: 12, margin: 0 }}>Your assigned classes, subjects, student assessments and academic contributions.</p>
    </section>

    <section style={{ display: "grid", gap: 10 }}>
      <div style={{ color: "#d9b45b", fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>YOUR ASSIGNED GRADES & SUBJECTS</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {assignments.map((a, i) => <button key={`${a.section_id}-${a.subject_id}-${i}`} onClick={() => { setSelected(a); setMode("view"); }} style={{ ...button, padding: "12px 15px", background: selected?.section_id === a.section_id && selected?.subject_id === a.subject_id ? "linear-gradient(110deg,#f2d98d,#c49a43)" : "#151814", color: selected?.section_id === a.section_id && selected?.subject_id === a.subject_id ? "#171208" : "#e6c879" }}><GraduationCap size={15}/>{classLabel(a)} <span style={{ opacity: .8 }}>—</span> {a.subject?.name}</button>)}
        {!assignments.length && !loading && <div style={{ color: "#999", padding: 15, border: "1px dashed #66552e", borderRadius: 8, width: "100%" }}>No active teaching assignments have been added by the administrator yet.</div>}
      </div>
    </section>

    {selected && <section style={{ border: "1px solid rgba(217,180,91,.25)", borderRadius: 13, background: "#111411", overflow: "hidden" }}>
      <div style={{ padding: 18, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center", borderBottom: "1px solid #393326" }}>
        <div><div style={{ color: "#d9b45b", fontSize: 9, letterSpacing: 2, fontWeight: 800 }}>CLASS ASSESSMENT REGISTER</div><h2 style={{ margin: "6px 0 0", fontSize: 20, color: "#f1dfad" }}>{classLabel(selected)} • {selected.subject?.name}</h2></div>
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
          <button style={button} onClick={() => setMode("edit")}><Pencil size={13}/> EDIT RESULT</button>
          <button style={button} onClick={() => setMode("view")}><Eye size={13}/> VIEW RESULT</button>
          <button style={goldButton} onClick={() => setMode("edit")}><FilePlus2 size={13}/> ADD RESULT</button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "13px 16px", borderBottom: "1px solid #302c20" }}>
        <button style={goldButton} onClick={() => void saveResults(false)} disabled={busy || mode !== "edit"}><Save size={13}/>{busy ? "SAVING…" : "SAVE DRAFT"}</button>
        <button style={goldButton} onClick={() => { if (window.confirm("Submit all eight assessment components for this subject and section to the administrator?")) void saveResults(true); }} disabled={busy || mode !== "edit"}><GraduationCap size={13}/> SUBMIT RESULTS</button>
        <button style={button} onClick={onOpenLibrary}><LibraryBig size={13}/> CONTRIBUTE TO DIGITAL LIBRARY</button>
        <button style={button} onClick={() => setExamOpen(true)}><Upload size={13}/> UPLOAD EXAM</button>
        <button style={button} onClick={() => void loadClass(selected)}><RefreshCw size={13}/> REFRESH</button>
        <span style={{ color: "#8e8d83", fontSize: 10, alignSelf: "center", marginLeft: "auto" }}>40 student rows • {students.length} registered</span>
      </div>
      {(error || message) && <div style={{ padding: 12, margin: 12, borderRadius: 7, color: error ? "#ffb3a9" : "#a9e6bd", background: error ? "#4a171766" : "#153b2366" }}>{error || message}</div>}
      <div style={{ overflowX: "auto", padding: 12 }}>
        <table style={{ width: "100%", minWidth: 1080, borderCollapse: "separate", borderSpacing: 0, fontSize: 11 }}>
          <thead><tr style={{ background: "#252216", color: "#f0d68d" }}>
            <th rowSpan={2} style={{ position: "sticky", left: 0, zIndex: 2, background: "#252216", padding: 10, textAlign: "left", borderBottom: "1px solid #6a572d" }}>No.</th>
            <th rowSpan={2} style={{ position: "sticky", left: 43, zIndex: 2, background: "#252216", padding: 10, minWidth: 190, textAlign: "left", borderBottom: "1px solid #6a572d" }}>Student Name</th>
            {ASSESSMENTS.map(a => <th key={a.key} style={{ minWidth: 105, padding: "9px 6px", textAlign: "center", borderBottom: "1px solid #6a572d" }}>{a.label}<div style={{ color: "#d9b45b", fontSize: 10, marginTop: 5 }}>({a.weight}%)</div></th>)}
            <th rowSpan={2} style={{ padding: 9, borderBottom: "1px solid #6a572d" }}>TOTAL / 100</th>
          </tr><tr style={{ background: "#1a1c17", color: "#aaa99e" }}>{ASSESSMENTS.map(a => <th key={a.key} style={{ padding: "6px", fontWeight: 500, fontSize: 9 }}>Score / {a.max}</th>)}</tr></thead>
          <tbody>{rows.map((student, index) => {
            const total = student ? ASSESSMENTS.reduce((sum, a) => sum + (Number(scores[student.id]?.[a.key]) || 0), 0) : 0;
            return <tr key={student?.id || `empty-${index}`} style={{ background: index % 2 ? "#151814" : "#10130f" }}>
              <td style={{ padding: 8, color: "#d9b45b", borderBottom: "1px solid #292b24", position: "sticky", left: 0, background: index % 2 ? "#151814" : "#10130f" }}>{index + 1}</td>
              <td style={{ padding: 8, borderBottom: "1px solid #292b24", position: "sticky", left: 43, background: index % 2 ? "#151814" : "#10130f", color: student ? "#eee6d3" : "#6e7068", fontWeight: 700 }}>{student ? nameOf(student) : "Awaiting student registration"}{student?.admission_number && <div style={{ color: "#85867d", fontSize: 9, fontWeight: 400 }}>{student.admission_number}</div>}</td>
              {ASSESSMENTS.map(a => <td key={a.key} style={{ padding: 5, borderBottom: "1px solid #292b24" }}><input aria-label={`${a.label} row ${index + 1}`} disabled={!student || mode !== "edit"} type="number" min="0" max={a.max} step="0.5" value={student ? scoreFor(student.id, a.key) : ""} onChange={e => student && setScores(prev => ({ ...prev, [student.id]: { ...(prev[student.id] || {}), [a.key]: e.target.value } }))} placeholder="—" style={{ ...field, opacity: student && mode === "edit" ? 1 : .48, textAlign: "center" }}/></td>)}
              <td style={{ padding: 8, textAlign: "center", color: "#e5c778", fontWeight: 800, borderBottom: "1px solid #292b24" }}>{student ? total.toFixed(1) : "—"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <div style={{ padding: "0 16px 15px", color: "#85867d", fontSize: 10 }}>Scores are entered out of the maximum marks shown. The assessment weights add up to 100%.</div>
    </section>}

    {examOpen && selected && <div onClick={() => setExamOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 50, background: "#000c", display: "grid", placeItems: "center", padding: 15 }}><form onSubmit={submitExam} onClick={e => e.stopPropagation()} style={{ width: "min(580px,100%)", maxHeight: "90vh", overflow: "auto", padding: 24, border: "1px solid #8b6d32", borderRadius: 13, background: "#111411", display: "grid", gap: 13 }}>
      <h2 style={{ margin: 0, color: "#f0d68d", fontFamily: "Georgia,serif" }}>Submit Examination Paper</h2><p style={{ margin: 0, color: "#999", fontSize: 11 }}>{classLabel(selected)} • {selected.subject?.name}</p>
      <label style={{ color: "#c9b982", fontSize: 10, fontWeight: 800 }}>ASSESSMENT TYPE</label><select required value={examType} onChange={e => setExamType(e.target.value)} style={field}>{["Worksheet 1", "Test 1", "Worksheet 2", "Test 2", "Worksheet 3", "Mid Exam", "Worksheet 4", "Final Exam"].map(x => <option key={x}>{x}</option>)}</select>
      <label style={{ color: "#c9b982", fontSize: 10, fontWeight: 800 }}>EXAM TITLE</label><input required value={examTitle} onChange={e => setExamTitle(e.target.value)} placeholder="e.g. Chapter 1 assessment" style={field}/>
      <label style={{ color: "#c9b982", fontSize: 10, fontWeight: 800 }}>INSTRUCTIONS / NOTES</label><textarea value={examInstructions} onChange={e => setExamInstructions(e.target.value)} rows={3} style={{ ...field, resize: "vertical" }}/>
      <label style={{ color: "#c9b982", fontSize: 10, fontWeight: 800 }}>ATTACH PDF OR DOCX</label><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required onChange={e => setExamFile(e.target.files?.[0] || null)} style={{ ...field, padding: 9 }}/>
      <div style={{ display: "flex", gap: 9, justifyContent: "flex-end" }}><button type="button" style={button} onClick={() => setExamOpen(false)}>CANCEL</button><button style={goldButton} disabled={busy}>{busy ? "SUBMITTING…" : "SUBMIT EXAM"}</button></div>
    </form></div>}
  </div>;
}

