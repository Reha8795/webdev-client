"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as quizzesClient from "../../../../../../client/quizzes";
import Editor from "react-simple-wysiwyg";

const inp = "border border-slate-300 rounded px-2 py-1";

function newQuestion() {
  return { type: "MULTIPLE_CHOICE", title: "New Question", points: 1, question: "",
    choices: [{ text: "Choice 1", correct: true }, { text: "Choice 2", correct: false }],
    trueFalseAnswer: true, possibleAnswers: ["answer"] };
}

export default function QuestionsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [backup, setBackup] = useState<any | null>(null);   // for Cancel revert; null = newly added
  useEffect(() => { (async () => { const q = await quizzesClient.fetchQuiz(qid); setQuiz(q); setQuestions(q.questions || []); })(); }, [qid]);
  if (!quiz) return <p>Loading…</p>;

  const total = questions.reduce((s, x) => s + (Number(x.points) || 0), 0);
  const upd = (i: number, patch: any) => setQuestions(questions.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const persist = async (qs: any[]) => { await quizzesClient.updateQuiz({ ...quiz, questions: qs }); };

  const addQ = () => { const qs = [...questions, newQuestion()]; setQuestions(qs); setEditing(qs.length - 1); setBackup(null); };
  const editQ = (i: number) => { setEditing(i); setBackup({ ...questions[i] }); };
  const delQ = async (i: number) => { const qs = questions.filter((_, j) => j !== i); setQuestions(qs); await persist(qs); };
  const saveQ = async (i: number) => { await persist(questions); setEditing(null); setBackup(null); };
  const cancelQ = (i: number) => {
    if (backup === null) { setQuestions(questions.filter((_, j) => j !== i)); }  // was newly added
    else { setQuestions(questions.map((x, j) => (j === i ? backup : x))); }
    setEditing(null); setBackup(null);
  };

  return (
    <div id="wd-questions-editor">
      <div className="flex gap-4 border-b border-slate-200 mb-4">
        <Link href={`/courses/${cid}/quizzes/${qid}/edit`} className="pb-2 text-sky-700">Details</Link>
        <span className="pb-2 border-b-2 border-red-600 font-semibold">Questions</span>
      </div>
      <p className="mb-3 font-semibold">Points: {total}</p>

      {questions.map((q, i) => (
        <div key={i} className="border border-slate-200 rounded p-4 mb-4">
          {editing === i ? (
            <>
              <div className="flex gap-3 items-center mb-3">
                <input className={inp + " flex-1"} value={q.title} onChange={(e) => upd(i, { title: e.target.value })} />
                <select className={inp} value={q.type} onChange={(e) => upd(i, { type: e.target.value })}>
                  <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                  <option value="TRUE_FALSE">True/False</option>
                  <option value="FILL_BLANK">Fill in the Blank</option>
                </select>
                <input className={inp + " w-20"} type="number" value={q.points} onChange={(e) => upd(i, { points: Number(e.target.value) })} />
                <span className="text-slate-500">pts</span>
              </div>
              <div className="mb-3"><Editor value={q.question} onChange={(e) => upd(i, { question: e.target.value })} /></div>

              {q.type === "MULTIPLE_CHOICE" && (
                <div>
                  {q.choices.map((c: any, ci: number) => (
                    <div key={ci} className="flex items-center gap-2 mb-1">
                      <input type="radio" name={`correct-${i}`} checked={!!c.correct}
                        onChange={() => upd(i, { choices: q.choices.map((x: any, k: number) => ({ ...x, correct: k === ci })) })} />
                      <input className={inp + " flex-1"} value={c.text}
                        onChange={(e) => upd(i, { choices: q.choices.map((x: any, k: number) => (k === ci ? { ...x, text: e.target.value } : x)) })} />
                      <button className="text-slate-500" onClick={() => upd(i, { choices: q.choices.filter((_: any, k: number) => k !== ci) })}>✕</button>
                    </div>
                  ))}
                  <button className="text-sky-700 text-sm" onClick={() => upd(i, { choices: [...q.choices, { text: "New Choice", correct: false }] })}>+ Add Choice</button>
                </div>
              )}
              {q.type === "TRUE_FALSE" && (
                <div className="flex gap-4">
                  <label><input type="radio" name={`tf-${i}`} checked={q.trueFalseAnswer === true} onChange={() => upd(i, { trueFalseAnswer: true })} /> True</label>
                  <label><input type="radio" name={`tf-${i}`} checked={q.trueFalseAnswer === false} onChange={() => upd(i, { trueFalseAnswer: false })} /> False</label>
                </div>
              )}
              {q.type === "FILL_BLANK" && (
                <div>
                  {q.possibleAnswers.map((pa: string, pi: number) => (
                    <div key={pi} className="flex items-center gap-2 mb-1">
                      <input className={inp + " flex-1"} value={pa}
                        onChange={(e) => upd(i, { possibleAnswers: q.possibleAnswers.map((x: string, k: number) => (k === pi ? e.target.value : x)) })} />
                      <button className="text-slate-500" onClick={() => upd(i, { possibleAnswers: q.possibleAnswers.filter((_: string, k: number) => k !== pi) })}>✕</button>
                    </div>
                  ))}
                  <button className="text-sky-700 text-sm" onClick={() => upd(i, { possibleAnswers: [...q.possibleAnswers, "answer"] })}>+ Add Answer (case-insensitive)</button>
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <button className="bg-red-600 text-white rounded px-3 py-1" onClick={() => saveQ(i)}>Save / Update Question</button>
                <button className="border border-slate-300 rounded px-3 py-1" onClick={() => cancelQ(i)}>Cancel</button>
              </div>
            </>
          ) : (
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold">{q.title} <span className="text-slate-400 text-sm">({q.type.replace("_", " ").toLowerCase()})</span></div>
                <div className="text-sm text-slate-500" dangerouslySetInnerHTML={{ __html: q.question || "(no text)" }} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-sm">{q.points} pts</span>
                <button className="border border-slate-300 rounded px-2 py-0.5 text-sm" onClick={() => editQ(i)}>Edit</button>
                <button className="text-red-600 text-sm" onClick={() => delQ(i)}>Delete</button>
              </div>
            </div>
          )}
        </div>
      ))}

      <button className="border border-slate-300 rounded px-3 py-2 mb-4" onClick={addQ}>+ New Question</button>
      <hr className="my-3" />
      <div className="flex justify-end gap-2">
        <Link href={`/courses/${cid}/quizzes`} className="border border-slate-300 rounded px-4 py-2">Done</Link>
      </div>
    </div>
  );
}
