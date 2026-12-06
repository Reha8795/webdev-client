"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "../../../store";
import * as quizzesClient from "../../../client/quizzes";
import * as attemptsClient from "../../../client/attempts";

function availability(q: any) {
  const now = new Date();
  const from = q.availableDate ? new Date(q.availableDate) : null;
  const until = q.untilDate ? new Date(q.untilDate) : null;
  if (until && now > until) return "Closed";
  if (from && now < from) return `Not available until ${q.availableDate}`;
  return "Available";
}

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const isFaculty = currentUser?.role === "FACULTY";
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState("name");
  const [scores, setScores] = useState<Record<string, number | null>>({});

  const load = async () => {
    let list = await quizzesClient.fetchQuizzesForCourse(cid);
    if (!isFaculty) list = list.filter((q: any) => q.published);
    setQuizzes(list);
    if (!isFaculty) {
      const s: Record<string, number | null> = {};
      for (const q of list) {
        try { const a = await attemptsClient.lastAttempt(q._id); s[q._id] = a ? a.score : null; } catch { s[q._id] = null; }
      }
      setScores(s);
    }
  };
  useEffect(() => { if (currentUser) load(); /* eslint-disable-next-line */ }, [currentUser]);

  const addQuiz = async () => {
    const q = await quizzesClient.createQuiz(cid, { title: "New Quiz", course: cid });
    router.push(`/courses/${cid}/quizzes/${q._id}/edit`);
  };
  const togglePublish = async (q: any) => { await quizzesClient.publishQuiz(q._id, !q.published); load(); };
  const removeQuiz = async (q: any) => { await quizzesClient.deleteQuiz(q._id); load(); };

  return (
    <div id="wd-quizzes">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xl font-bold">Quizzes</h3>
        {isFaculty && (<div className="flex gap-2 items-center"><select className="border border-slate-300 rounded px-2 py-1 text-sm" value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="name">Sort: Name</option><option value="due">Sort: Due Date</option><option value="available">Sort: Available Date</option></select><button id="wd-add-quiz" className="bg-red-600 text-white rounded px-3 py-2" onClick={addQuiz}>+ Quiz</button></div>)}
      </div>

      {quizzes.length === 0 && (
        <p className="text-slate-500">No quizzes yet. {isFaculty ? "Click + Quiz to add one." : "Check back later."}</p>
      )}

      <ul className="list-none p-0 border border-slate-200 rounded">
        {[...quizzes].sort((a, b) => sortBy === "name" ? (a.title||"").localeCompare(b.title||"") : sortBy === "due" ? (a.dueDate||"").localeCompare(b.dueDate||"") : (a.availableDate||"").localeCompare(b.availableDate||"")).map((q) => (
          <li key={q._id} className="wd-quiz-list-item flex items-center gap-3 px-4 py-3 border-b border-slate-100 last:border-b-0 border-l-4 border-l-green-600">
            <button title="toggle publish" onClick={() => isFaculty && togglePublish(q)} className="text-lg">
              {q.published ? "✅" : "🚫"}
            </button>
            <div className="flex-1">
              <Link href={`/courses/${cid}/quizzes/${q._id}`} className="font-semibold text-slate-800 no-underline hover:underline">
                {q.title}
              </Link>
              <p className="text-sm text-slate-500">
                <b>{availability(q)}</b>
                {q.dueDate ? ` | Due ${q.dueDate}` : ""} | {q.points ?? 0} pts | {q.questions?.length ?? 0} Questions
                {!isFaculty && scores[q._id] != null ? ` | Score: ${scores[q._id]}` : ""}
              </p>
            </div>
            {isFaculty && (
              <div className="flex gap-2">
                <Link href={`/courses/${cid}/quizzes/${q._id}`} className="border border-slate-300 rounded px-2 py-1 text-sm">Edit</Link>
                <button className="border border-slate-300 rounded px-2 py-1 text-sm" onClick={() => togglePublish(q)}>{q.published ? "Unpublish" : "Publish"}</button>
                <button className="bg-red-600 text-white rounded px-2 py-1 text-sm" onClick={() => removeQuiz(q)}>Delete</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
