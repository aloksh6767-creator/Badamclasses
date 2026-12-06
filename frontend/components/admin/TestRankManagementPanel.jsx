"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

const views = ["Exams & tests", "Question bank", "Analytics", "Students", "Payments", "Leaderboards", "Audit log"];
const initialForm = {
  title: "",
  examName: "SSC CGL",
  examFamily: "SSC",
  testType: "full",
  subject: "",
  durationMinutes: 60,
  marksPerQuestion: 2,
  negativeMarks: 0.5,
  status: "draft",
  publishAt: "",
  closeAt: "",
  questions: "[]"
};

const formatDate = (value) => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";
const errorText = (error) => [error?.message, ...(Array.isArray(error?.errors) ? error.errors : [])].filter(Boolean).join(" ");

export default function TestRankManagementPanel() {
  const [view, setView] = useState(views[0]);
  const [tests, setTests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [leaderboard, setLeaderboard] = useState(null);
  const [leaderboardTest, setLeaderboardTest] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [testData, questionData, analyticsData, studentData, enrollmentData, auditData] = await Promise.all([
        apiFetch("/test-rank/admin/tests"),
        apiFetch("/test-rank/admin/questions"),
        apiFetch("/test-rank/admin/analytics"),
        apiFetch("/test-rank/admin/students"),
        apiFetch("/test-rank/admin/enrollments"),
        apiFetch("/test-rank/admin/audit-logs")
      ]);
      setTests(testData.tests || []);
      setQuestions(questionData.questions || []);
      setAnalytics(analyticsData);
      setStudents(studentData.students || []);
      setEnrollments(enrollmentData.records || []);
      setAuditLogs(auditData.logs || []);
    } catch (loadError) {
      setError(errorText(loadError) || "Exam management data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return questions.filter((item) => !query || `${item.question} ${item.examName} ${item.subject} ${item.topic} ${item.testTitle}`.toLocaleLowerCase().includes(query));
  }, [questions, search]);
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return students.filter((item) => !query || `${item.name} ${item.email} ${item.phone}`.toLocaleLowerCase().includes(query));
  }, [students, search]);
  const filteredEnrollments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return enrollments.filter((item) => !query || `${item.studentName} ${item.studentEmail} ${item.courseTitle} ${item.paymentId}`.toLocaleLowerCase().includes(query));
  }, [enrollments, search]);

  const saveTest = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const parsed = JSON.parse(form.questions);
      const payload = {
        ...form,
        questions: Array.isArray(parsed) ? parsed : parsed.questions,
        publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
        closeAt: form.closeAt ? new Date(form.closeAt).toISOString() : null
      };
      const result = await apiFetch(editingId ? `/test-rank/admin/tests/${encodeURIComponent(editingId)}` : "/test-rank/admin/tests", { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) });
      setMessage(`${editingId ? "Updated" : "Created"} ${result.test.title} with ${result.test.questionCount} structurally validated questions.${result.auditLogged ? "" : " Audit log storage failed; the server recorded the failure."}`);
      setForm(initialForm);
      setEditingId("");
      await load();
    } catch (saveError) {
      setError(errorText(saveError) || "Check the question JSON and try again.");
    } finally { setBusy(false); }
  };

  const editTest = async (test) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const { test: detail } = await apiFetch(`/test-rank/admin/tests/${encodeURIComponent(test.id)}`);
      const localDate = (value) => {
        if (!value) return "";
        const date = new Date(value);
        return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
      };
      setForm({
        title: detail.title || "", examName: detail.examName || "Online MCQ", examFamily: detail.examFamily || "",
        testType: detail.testType || "full", subject: detail.subject || "", durationMinutes: detail.durationMinutes || 30,
        marksPerQuestion: detail.marksPerQuestion ?? 1, negativeMarks: detail.negativeMarks ?? 0,
        status: detail.status || "draft", publishAt: localDate(detail.publishAt), closeAt: localDate(detail.closeAt),
        questions: JSON.stringify(detail.questions || [], null, 2)
      });
      setEditingId(test.id);
      setView("Exams & tests");
      document.getElementById("test-rank-exam-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (editError) { setError(errorText(editError)); }
    finally { setBusy(false); }
  };

  const changeStatus = async (test, status) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await apiFetch(`/test-rank/admin/tests/${encodeURIComponent(test.id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setMessage(`${test.title} moved to ${status}.${result.auditLogged ? "" : " Audit log storage failed; the server recorded the failure."}`);
      await load();
    } catch (statusError) { setError(errorText(statusError)); }
    finally { setBusy(false); }
  };

  const showLeaderboard = async (test) => {
    setBusy(true); setError(""); setLeaderboard(null); setLeaderboardTest(test.id);
    try { setLeaderboard(await apiFetch(`/test-rank/admin/leaderboards/${encodeURIComponent(test.id)}`)); }
    catch (boardError) { setError(errorText(boardError)); }
    finally { setBusy(false); }
  };

  const importQuestionFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setForm((current) => ({ ...current, questions: "Loading file…" }));
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rows = Array.isArray(parsed) ? parsed : parsed.questions;
      if (!Array.isArray(rows)) throw new Error("The JSON file must contain a questions array.");
      setForm((current) => ({ ...current, ...(Array.isArray(parsed) ? {} : { title: parsed.title || current.title, examName: parsed.examName || current.examName, examFamily: parsed.examFamily || current.examFamily }), questions: JSON.stringify(rows, null, 2) }));
      setMessage(`${rows.length} questions loaded. Review the answer keys, then save as draft.`);
      setError("");
    } catch (importError) {
      setForm((current) => ({ ...current, questions: current.questions === "Loading file…" ? "[]" : current.questions }));
      setError(importError.message || "Could not read this JSON question file.");
    } finally { event.target.value = ""; }
  };

  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[["Students", analytics?.totals?.students], ["Exam tests", analytics?.totals?.tests], ["Published", analytics?.totals?.publishedTests], ["Submitted attempts", analytics?.totals?.submittedAttempts]].map(([label, value]) => <div key={label} className="rounded-xl border border-violet-200 bg-gradient-to-br from-white to-violet-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-violet-700">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value == null ? "—" : Number(value).toLocaleString("en-IN")}</p></div>)}
    </div>

    <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2" role="group" aria-label="Exam management views">
      {views.map((item) => <button key={item} type="button" aria-pressed={view === item} onClick={() => { setView(item); setSearch(""); }} className={`min-h-10 shrink-0 rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${view === item ? "bg-violet-700 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-violet-50"}`}>{item}</button>)}
      <button type="button" onClick={() => void load()} disabled={loading} className="ml-auto min-h-10 shrink-0 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 disabled:opacity-50">{loading ? "Refreshing…" : "Refresh"}</button>
    </div>

    {error ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{error}</div> : null}
    {message ? <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</div> : null}
    {loading ? <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">Loading examination management data…</div> : null}

    {!loading && view === "Exams & tests" ? <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,.75fr)_minmax(0,1.25fr)]">
      <form id="test-rank-exam-editor" onSubmit={saveTest} className="scroll-mt-5 space-y-4 rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
        <div><p className="text-xs font-bold uppercase tracking-widest text-violet-700">{editingId ? "Edit draft" : "New examination"}</p><h3 className="mt-1 text-xl font-bold text-slate-900">{editingId ? "Update exam test" : "Create or bulk import a test"}</h3><p className="mt-1 text-sm text-slate-600">The server checks the answer-key format and option structure. A subject reviewer must still verify the actual answer is correct.</p></div>
        <label className="block text-sm font-semibold text-slate-700">Test title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={inputClass} maxLength={120} /></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700">Exam<input required value={form.examName} onChange={(event) => setForm({ ...form, examName: event.target.value })} className={inputClass} maxLength={100} /></label><label className="block text-sm font-semibold text-slate-700">Exam family<input value={form.examFamily} onChange={(event) => setForm({ ...form, examFamily: event.target.value })} className={inputClass} placeholder="SSC, Railway…" /></label></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700">Format<select value={form.testType} onChange={(event) => setForm({ ...form, testType: event.target.value })} className={inputClass}><option value="full">Full mock</option><option value="sectional">Sectional</option><option value="topic">Topic-wise</option><option value="pyq">PYQ</option></select></label><label className="block text-sm font-semibold text-slate-700">Subject<input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} className={inputClass} /></label></div>
        <div className="grid gap-3 sm:grid-cols-3"><label className="block text-sm font-semibold text-slate-700">Minutes<input type="number" min="1" max="240" value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: Number(event.target.value) })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Marks / Q<input type="number" min="0" step="0.25" value={form.marksPerQuestion} onChange={(event) => setForm({ ...form, marksPerQuestion: Number(event.target.value) })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Negative / Q<input type="number" min="0" step="0.25" value={form.negativeMarks} onChange={(event) => setForm({ ...form, negativeMarks: Number(event.target.value) })} className={inputClass} /></label></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700">Publish at (optional)<input type="datetime-local" value={form.publishAt} onChange={(event) => setForm({ ...form, publishAt: event.target.value })} className={inputClass} /></label><label className="block text-sm font-semibold text-slate-700">Close at (optional)<input type="datetime-local" value={form.closeAt} onChange={(event) => setForm({ ...form, closeAt: event.target.value })} className={inputClass} /></label></div>
        <label className="block text-sm font-semibold text-slate-700">Import JSON file<input type="file" accept="application/json,.json" onChange={importQuestionFile} className={`${inputClass} file:mr-2 file:rounded-md file:border-0 file:bg-violet-100 file:px-2 file:py-1 file:font-semibold`} /></label>
        <label className="block text-sm font-semibold text-slate-700">Question bank JSON<textarea required rows={10} value={form.questions} onChange={(event) => setForm({ ...form, questions: event.target.value })} className={`${inputClass} font-mono text-xs leading-5`} aria-describedby="question-json-help" /></label>
        <p id="question-json-help" className="-mt-2 text-xs leading-5 text-slate-500">Use a JSON array of questions or an object with a <code>questions</code> array. Each item needs <code>question</code>, four <code>options</code>, numeric zero-based <code>answer</code> (0–3) or letter answer (A–D), plus optional subject, section, topic, language and explanation. Duplicate text inside the imported test is rejected.</p>
        <div className="flex gap-2"><button type="submit" disabled={busy} className="min-h-11 flex-1 rounded-lg bg-gradient-to-r from-violet-700 to-violet-600 px-4 text-sm font-bold text-white shadow hover:brightness-105 disabled:opacity-50">{busy ? "Validating and saving…" : editingId ? "Validate & update" : "Validate & save draft"}</button>{editingId ? <button type="button" onClick={() => { setEditingId(""); setForm(initialForm); }} className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700">Cancel</button> : null}</div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-900">Exam schedule</h3><p className="mt-1 text-sm text-slate-600">Published tests are visible only within their configured availability window.</p></div><span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800">{tests.length} tests</span></div>
        {tests.length ? <div className="mt-4 space-y-3">{tests.map((test) => <article key={test.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h4 className="font-bold text-slate-900">{test.title}</h4><p className="mt-1 text-sm text-slate-600">{[test.examName, test.examFamily, test.testType, `${test.questionCount} questions`, `${test.durationMinutes} min`].filter(Boolean).join(" · ")}</p><p className="mt-1 text-xs text-slate-500">Opens: {formatDate(test.publishAt)} · Closes: {formatDate(test.closeAt)} · Negative: {test.negativeMarks}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${test.status === "published" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>{test.status}</span></div><div className="mt-3 flex flex-wrap gap-2">{test.status === "draft" ? <button type="button" onClick={() => void editTest(test)} disabled={busy} className={smallButtonClass}>Edit draft</button> : null}{test.status === "published" ? <button type="button" onClick={() => void changeStatus(test, "draft")} disabled={busy} className={smallButtonClass}>Move to draft</button> : <button type="button" onClick={() => void changeStatus(test, "published")} disabled={busy} className={smallButtonClass}>Publish</button>}{test.status === "published" ? <button type="button" onClick={() => void showLeaderboard(test)} disabled={busy} className={smallButtonClass}>Review leaderboard</button> : null}</div></article>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">No server-backed exam tests yet. Imported sets appear here after validation.</p>}
      </div>
    </div> : null}

    {!loading && view === "Question bank" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><ListHeader title="Question bank" subtitle={`${filteredQuestions.length} questions from saved exam tests`} search={search} setSearch={setSearch} /><div className="mt-4 space-y-3">{filteredQuestions.slice(0, 100).map((item) => <article key={item.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap gap-2 text-[11px] font-semibold text-violet-800"><span>{item.examName}</span><span>· {item.testTitle}</span><span>· {item.subject || item.section || "General"}</span>{item.topic ? <span>· {item.topic}</span> : null}</div><p className="mt-2 font-semibold text-slate-900">{item.question}</p><ol className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">{item.options.map((option, index) => <li key={`${item.id}-${index}`} className={index === item.answer ? "font-semibold text-emerald-800" : ""}>{String.fromCharCode(65 + index)}. {option}{index === item.answer ? " · answer" : ""}</li>)}</ol>{item.explanation ? <p className="mt-2 text-xs leading-5 text-slate-500">{item.explanation}</p> : null}</article>)}{filteredQuestions.length > 100 ? <p className="text-sm text-slate-500">Showing the first 100 matching questions. Refine your search to narrow the bank.</p> : null}{!filteredQuestions.length ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">No questions match this search.</p> : null}</div></div> : null}

    {!loading && view === "Analytics" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-900">Test performance</h3><p className="mt-1 text-sm text-slate-600">Aggregates use submitted attempts and saved enrolment records.</p></div><p className="text-xs text-slate-500">Updated {formatDate(analytics?.generatedAt)}</p></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Test</th><th className="p-3">Status</th><th className="p-3">Questions</th><th className="p-3">Submissions</th><th className="p-3">Avg score</th><th className="p-3">Top score</th></tr></thead><tbody className="divide-y divide-slate-100">{(analytics?.tests || []).map((test) => <tr key={test.id}><td className="p-3 font-semibold text-slate-800">{test.title}<span className="block text-xs font-normal text-slate-500">{test.examName}</span></td><td className="p-3 capitalize">{test.status}</td><td className="p-3">{test.questionCount}</td><td className="p-3">{test.attempts}</td><td className="p-3">{test.averageScore ?? "—"}</td><td className="p-3">{test.topScore ?? "—"}</td></tr>)}</tbody></table>{!analytics?.tests?.length ? <p className="p-5 text-sm text-slate-500">No exam test data exists yet.</p> : null}</div><p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">Historical test revisions are protected from editing after attempts exist so these comparisons stay meaningful. Recruitment rank estimates are not generated from mock-test data.</p></div> : null}

    {!loading && view === "Students" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><ListHeader title="Student directory" subtitle={`${filteredStudents.length} student accounts · read-only view`} search={search} setSearch={setSearch} /><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Student</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Joined</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredStudents.map((student) => <tr key={student.id}><td className="p-3 font-semibold text-slate-800">{student.name}</td><td className="p-3">{student.email}</td><td className="p-3">{student.phone || "—"}</td><td className="p-3 text-slate-500">{formatDate(student.createdAt)}</td></tr>)}</tbody></table>{!filteredStudents.length ? <p className="p-5 text-sm text-slate-500">No student records match this search.</p> : null}</div><p className="mt-3 text-xs text-slate-500">Role changes and account suspension are not enabled in this console.</p></div> : null}

    {!loading && view === "Payments" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><ListHeader title="Confirmed course enrollments" subtitle={`${filteredEnrollments.length} saved enrollment records`} search={search} setSearch={setSearch} /><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Student</th><th className="p-3">Course</th><th className="p-3">Amount</th><th className="p-3">Provider / IDs</th><th className="p-3">Recorded</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredEnrollments.map((item) => <tr key={item.id}><td className="p-3 font-semibold text-slate-800">{item.studentName}<span className="block text-xs font-normal text-slate-500">{item.studentEmail}</span></td><td className="p-3">{item.courseTitle}</td><td className="p-3">{item.currency} {item.amount}</td><td className="p-3 text-xs">{item.paymentProvider}<span className="block text-slate-500">{item.paymentId || item.orderId || "No gateway reference stored"}</span></td><td className="p-3 text-slate-500">{formatDate(item.createdAt)}</td></tr>)}</tbody></table>{!filteredEnrollments.length ? <p className="p-5 text-sm text-slate-500">No confirmed enrollment records found.</p> : null}</div><p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">The current backend stores confirmed enrollments, not failed checkout records, subscriptions, or coupon redemptions. This view reports only the records that exist.</p></div> : null}

    {!loading && view === "Leaderboards" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-bold text-slate-900">Verified test leaderboards</h3><p className="mt-1 text-sm text-slate-600">Candidate display names are privacy-safe aliases; the endpoint excludes non-ranking practice attempts.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{tests.filter((test) => test.status === "published").map((test) => <button key={test.id} type="button" onClick={() => void showLeaderboard(test)} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 text-left hover:border-violet-300"><span><b className="block text-sm text-slate-900">{test.title}</b><span className="text-xs text-slate-500">{test.examName}</span></span><span aria-hidden="true" className="text-violet-700">→</span></button>)}</div>{leaderboard ? <section className="mt-5 rounded-xl bg-violet-50 p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-bold text-slate-900">{leaderboard.title}</h4><span className="text-xs text-slate-600">{leaderboard.participantCount} eligible submissions</span></div>{leaderboard.leaderboard?.length ? <ol className="mt-3 divide-y divide-violet-100">{leaderboard.leaderboard.map((item) => <li key={`${item.rank}:${item.displayName}`} className="flex justify-between py-2 text-sm"><span><b className="mr-3 text-violet-800">#{item.rank}</b>{item.displayName}</span><span>{item.score}/{item.maxMarks}</span></li>)}</ol> : <p className="mt-3 text-sm text-slate-500">No eligible submissions are available yet.</p>}</section> : null}{leaderboardTest && !leaderboard && busy ? <p role="status" className="mt-4 text-sm text-slate-500">Loading verified leaderboard…</p> : null}</div> : null}

    {!loading && view === "Audit log" ? <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-bold text-slate-900">Examination audit log</h3><p className="mt-1 text-sm text-slate-600">Privileged changes to exam tests and publication status are recorded server-side.</p><div className="mt-4 divide-y divide-slate-100">{auditLogs.map((item) => <article key={item._id || item.id} className="py-3"><div className="flex flex-wrap justify-between gap-2"><b className="text-sm text-slate-800">{item.action} · {item.entityType}</b><time className="text-xs text-slate-500">{formatDate(item.createdAt)}</time></div><p className="mt-1 text-sm text-slate-600">{item.summary}</p><p className="mt-1 text-xs text-slate-500">{item.actorEmail || item.actorId}</p></article>)}{!auditLogs.length ? <p className="py-5 text-sm text-slate-500">No examination management changes recorded yet.</p> : null}</div></div> : null}
  </div>;
}

function ListHeader({ title, subtitle, search, setSearch }) {
  return <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-900">{title}</h3><p className="mt-1 text-sm text-slate-600">{subtitle}</p></div><label className="text-xs font-semibold text-slate-600">Search<input value={search} onChange={(event) => setSearch(event.target.value)} className={`${inputClass} min-w-56`} /></label></div>;
}

const inputClass = "mt-1 block min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";
const smallButtonClass = "min-h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50";
