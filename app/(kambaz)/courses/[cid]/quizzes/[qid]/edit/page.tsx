"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as quizzesClient from "../../../../../client/quizzes";
import Editor from "react-simple-wysiwyg";

const field = "border border-slate-300 rounded px-3 py-2 w-full";
const row = "flex items-start gap-4 mb-3";
const lbl = "w-48 text-right text-slate-600 pt-2";

export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [q, setQ] = useState<any>(null);
  useEffect(() => { (async () => setQ(await quizzesClient.fetchQuiz(qid)))(); }, [qid]);
  if (!q) return <p>Loading…</p>;
  const set = (k: string, v: any) => setQ({ ...q, [k]: v });

  const save = async () => { await quizzesClient.updateQuiz(q); router.push(`/courses/${cid}/quizzes/${qid}`); };
  const savePublish = async () => { await quizzesClient.updateQuiz(q); await quizzesClient.publishQuiz(qid, true); router.push(`/courses/${cid}/quizzes`); };

  return (
    <div id="wd-quiz-editor">
      <div className="flex gap-4 border-b border-slate-200 mb-4">
        <span className="pb-2 border-b-2 border-red-600 font-semibold">Details</span>
        <Link href={`/courses/${cid}/quizzes/${qid}/edit/questions`} className="pb-2 text-sky-700">Questions</Link>
      </div>

      <div className={row}><label className={lbl}>Title</label><input className={field} value={q.title} onChange={(e) => set("title", e.target.value)} /></div>
      <div className={row}><label className={lbl}>Description</label><div className="w-full"><Editor value={q.description || ""} onChange={(e) => set("description", e.target.value)} /></div></div>
      <div className={row}><label className={lbl}>Quiz Type</label>
        <select className={field} value={q.quizType} onChange={(e) => set("quizType", e.target.value)}>
          <option>Graded Quiz</option><option>Practice Quiz</option><option>Graded Survey</option><option>Ungraded Survey</option>
        </select></div>
      <div className={row}><label className={lbl}>Points</label><input className={field} type="number" value={q.points} readOnly /></div>
      <div className={row}><label className={lbl}>Assignment Group</label>
        <select className={field} value={q.assignmentGroup} onChange={(e) => set("assignmentGroup", e.target.value)}>
          <option>Quizzes</option><option>Exams</option><option>Assignments</option><option>Project</option>
        </select></div>
      <div className={row}><label className={lbl}>Shuffle Answers</label>
        <select className={field} value={q.shuffleAnswers ? "Yes" : "No"} onChange={(e) => set("shuffleAnswers", e.target.value === "Yes")}><option>Yes</option><option>No</option></select></div>
      <div className={row}><label className={lbl}>Time Limit (min)</label><input className={field} type="number" value={q.timeLimit} onChange={(e) => set("timeLimit", Number(e.target.value))} /></div>
      <div className={row}><label className={lbl}>Multiple Attempts</label>
        <select className={field} value={q.multipleAttempts ? "Yes" : "No"} onChange={(e) => set("multipleAttempts", e.target.value === "Yes")}><option>No</option><option>Yes</option></select></div>
      <div className={row}><label className={lbl}>How Many Attempts</label><input className={field} type="number" value={q.howManyAttempts} onChange={(e) => set("howManyAttempts", Number(e.target.value))} /></div>
      <div className={row}><label className={lbl}>Show Correct Answers</label><input className={field} value={q.showCorrectAnswers} onChange={(e) => set("showCorrectAnswers", e.target.value)} /></div>
      <div className={row}><label className={lbl}>Access Code</label><input className={field} value={q.accessCode} onChange={(e) => set("accessCode", e.target.value)} /></div>
      <div className={row}><label className={lbl}>One Question at a Time</label>
        <select className={field} value={q.oneQuestionAtATime ? "Yes" : "No"} onChange={(e) => set("oneQuestionAtATime", e.target.value === "Yes")}><option>Yes</option><option>No</option></select></div>
      <div className={row}><label className={lbl}>Webcam Required</label>
        <select className={field} value={q.webcamRequired ? "Yes" : "No"} onChange={(e) => set("webcamRequired", e.target.value === "Yes")}><option>No</option><option>Yes</option></select></div>
      <div className={row}><label className={lbl}>Lock Questions After Answering</label>
        <select className={field} value={q.lockQuestionsAfterAnswering ? "Yes" : "No"} onChange={(e) => set("lockQuestionsAfterAnswering", e.target.value === "Yes")}><option>No</option><option>Yes</option></select></div>
      <div className={row}><label className={lbl}>Due Date</label><input className={field} type="date" value={q.dueDate || ""} onChange={(e) => set("dueDate", e.target.value)} /></div>
      <div className={row}><label className={lbl}>Available Date</label><input className={field} type="date" value={q.availableDate || ""} onChange={(e) => set("availableDate", e.target.value)} /></div>
      <div className={row}><label className={lbl}>Until Date</label><input className={field} type="date" value={q.untilDate || ""} onChange={(e) => set("untilDate", e.target.value)} /></div>

      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <Link href={`/courses/${cid}/quizzes`} className="border border-slate-300 rounded px-4 py-2">Cancel</Link>
        <button className="bg-slate-700 text-white rounded px-4 py-2" onClick={save}>Save</button>
        <button className="bg-red-600 text-white rounded px-4 py-2" onClick={savePublish}>Save and Publish</button>
      </div>
    </div>
  );
}
