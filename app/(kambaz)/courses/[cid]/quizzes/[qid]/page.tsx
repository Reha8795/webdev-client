"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store";
import * as quizzesClient from "../../../../client/quizzes";
import * as attemptsClient from "../../../../client/attempts";

const rows: [string, (q: any) => any][] = [
  ["Quiz Type", (q) => q.quizType],
  ["Points", (q) => q.points],
  ["Assignment Group", (q) => q.assignmentGroup],
  ["Shuffle Answers", (q) => (q.shuffleAnswers ? "Yes" : "No")],
  ["Time Limit", (q) => `${q.timeLimit} Minutes`],
  ["Multiple Attempts", (q) => (q.multipleAttempts ? "Yes" : "No")],
  ["How Many Attempts", (q) => q.howManyAttempts],
  ["Show Correct Answers", (q) => q.showCorrectAnswers || "—"],
  ["Access Code", (q) => q.accessCode || "—"],
  ["One Question at a Time", (q) => (q.oneQuestionAtATime ? "Yes" : "No")],
  ["Webcam Required", (q) => (q.webcamRequired ? "Yes" : "No")],
  ["Lock Questions After Answering", (q) => (q.lockQuestionsAfterAnswering ? "Yes" : "No")],
  ["Due Date", (q) => q.dueDate || "—"],
  ["Available Date", (q) => q.availableDate || "—"],
  ["Until Date", (q) => q.untilDate || "—"],
];

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const isFaculty = currentUser?.role === "FACULTY";
  const [quiz, setQuiz] = useState<any>(null);
  const [last, setLast] = useState<any>(null);
  useEffect(() => {
    (async () => {
      setQuiz(await quizzesClient.fetchQuiz(qid));
      try { setLast(await attemptsClient.lastAttempt(qid)); } catch {}
    })();
  }, [qid]);
  if (!quiz) return <p>Loading…</p>;

  return (
    <div id="wd-quiz-details">
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-2xl font-bold">{quiz.title}</h3>
        {isFaculty && <>
          <Link href={`/courses/${cid}/quizzes/${qid}/take?preview=1`} className="border border-slate-300 rounded px-3 py-1">Preview</Link>
          <Link href={`/courses/${cid}/quizzes/${qid}/edit`} className="border border-slate-300 rounded px-3 py-1">Edit</Link>
        </>}
      </div>

      {isFaculty ? (
        <table className="text-left">
          <tbody>
            {rows.map(([label, fn]) => (
              <tr key={label} className="border-b border-slate-100">
                <td className="py-1 pr-6 font-semibold text-slate-600 text-right">{label}</td>
                <td className="py-1">{String(fn(quiz))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div>
          <p className="text-slate-600 mb-2">Points: {quiz.points} · {quiz.questions?.length ?? 0} Questions{quiz.dueDate ? ` · Due ${quiz.dueDate}` : ""}</p>
          {last && <p className="mb-2">Last score: <b>{last.score}</b> / {quiz.points}</p>}
          <Link href={`/courses/${cid}/quizzes/${qid}/take`} className="inline-block bg-red-600 text-white rounded px-4 py-2">Start Quiz</Link>
          {last && <Link href={`/courses/${cid}/quizzes/${qid}/take?review=1`} className="inline-block ml-2 border border-slate-300 rounded px-4 py-2">View Last Attempt</Link>}
        </div>
      )}
    </div>
  );
}
