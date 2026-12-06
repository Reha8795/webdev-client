"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store";
import * as quizzesClient from "../../../../../client/quizzes";
import * as attemptsClient from "../../../../../client/attempts";

export default function TakeQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const sp = useSearchParams();
  const preview = sp.get("preview") === "1";
  const review = sp.get("review") === "1";
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);

  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [result, setResult] = useState<any>(null);     // graded attempt
  const [count, setCount] = useState(0);

  useEffect(() => {
    (async () => {
      const q = await quizzesClient.fetchQuiz(qid); setQuiz(q);
      try { const c = await attemptsClient.attemptCount(qid); setCount(c.count || 0); } catch {}
      if (review) { try { setResult(await attemptsClient.lastAttempt(qid)); } catch {} }
    })();
  }, [qid, review]);
  if (!quiz) return <p>Loading…</p>;

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const exhausted = !preview && currentUser?.role === "STUDENT" && count >= allowed && !result;

  const setAns = (q: any, v: any) => setAnswers({ ...answers, [q._id]: v });
  const submit = async () => {
    const payload = quiz.questions.map((q: any) => ({ questionId: q._id, answer: answers[q._id] }));
    const graded = await attemptsClient.submitAttempt(qid, payload);
    setResult(graded); setCount(count + 1);
  };

  const gradedFor = (qid2: string) => result?.answers?.find((a: any) => a.questionId === qid2);
  const locked = !!result || review;

  return (
    <div id="wd-quiz-take">
      <h3 className="text-2xl font-bold mb-1">{quiz.title} {preview && <span className="text-sm text-amber-600">(Preview)</span>}</h3>
      {result && <p className="mb-3 text-lg">Score: <b>{result.score}</b> / {quiz.points}</p>}
      {exhausted && <p className="text-red-600 mb-3">You have used all {allowed} attempt(s).</p>}

      {quiz.questions.map((q: any, i: number) => {
        const g = gradedFor(q._id);
        const border = g ? (g.correct ? "border-green-500" : "border-red-500") : "border-slate-200";
        return (
          <div key={q._id} className={`border-2 ${border} rounded p-4 mb-4`}>
            <div className="flex justify-between">
              <b>Question {i + 1}</b>
              <span>{q.points} pts {g && (g.correct ? "✅" : "❌")}</span>
            </div>
            <p className="my-2">{q.question || q.title}</p>

            {q.type === "MULTIPLE_CHOICE" && q.choices.map((c: any, ci: number) => (
              <label key={ci} className="block py-0.5">
                <input type="radio" name={`q-${q._id}`} disabled={locked || exhausted}
                  checked={(g ? g.answer : answers[q._id]) === c.text}
                  onChange={() => setAns(q, c.text)} /> {c.text}
              </label>
            ))}

            {q.type === "TRUE_FALSE" && [true, false].map((tf) => (
              <label key={String(tf)} className="block py-0.5">
                <input type="radio" name={`q-${q._id}`} disabled={locked || exhausted}
                  checked={(g ? g.answer : answers[q._id]) === tf}
                  onChange={() => setAns(q, tf)} /> {tf ? "True" : "False"}
              </label>
            ))}

            {q.type === "FILL_BLANK" && (
              <input className="border border-slate-300 rounded px-2 py-1" disabled={locked || exhausted}
                value={(g ? g.answer : answers[q._id]) ?? ""} onChange={(e) => setAns(q, e.target.value)} />
            )}
          </div>
        );
      })}

      <div className="flex gap-2">
        {!locked && !exhausted && <button className="bg-red-600 text-white rounded px-4 py-2" onClick={submit}>Submit Quiz</button>}
        <Link href={`/courses/${cid}/quizzes/${qid}`} className="border border-slate-300 rounded px-4 py-2">Back to Details</Link>
        {preview && <Link href={`/courses/${cid}/quizzes/${qid}/edit/questions`} className="border border-slate-300 rounded px-4 py-2">Edit Quiz</Link>}
      </div>
    </div>
  );
}
