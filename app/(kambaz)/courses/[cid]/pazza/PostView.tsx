"use client";
import { useState } from "react";
import Editor from "react-simple-wysiwyg";
import * as postsClient from "../../../client/posts";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const now = () => new Date().toLocaleString();

export default function PostView({ post, currentUser, onChange }: { post: any; currentUser: any; onChange: () => void }) {
  const isFac = currentUser?.role === "FACULTY";
  const canManage = (authorId: string) => isFac || authorId === currentUser?._id;
  const [editingPost, setEditingPost] = useState(false);
  const [pSummary, setPSummary] = useState(post.summary);
  const [pDetails, setPDetails] = useState(post.details);
  const [ans, setAns] = useState("");
  const [disc, setDisc] = useState("");
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const save = async (updated: any) => { await postsClient.updatePost(updated); onChange(); };

  const savePostEdit = async () => { await save({ ...post, summary: pSummary, details: pDetails }); setEditingPost(false); };
  const deletePost = async () => { await postsClient.deletePost(post._id); onChange(); };

  const addAnswer = async () => {
    if (!ans.trim()) return;
    const a = { id: uid(), author: currentUser._id, authorName: currentUser.firstName || currentUser.username, authorRole: currentUser.role, text: ans, createdAt: now() };
    await save({ ...post, answers: [...(post.answers || []), a] }); setAns("");
  };
  const delAnswer = async (id: string) => save({ ...post, answers: post.answers.filter((a: any) => a.id !== id) });
  const saveAnswerEdit = async (id: string) => { await save({ ...post, answers: post.answers.map((a: any) => a.id === id ? { ...a, text: editText } : a) }); setEditId(null); };

  const addDisc = async () => {
    if (!disc.trim()) return;
    const d = { id: uid(), author: currentUser._id, authorName: currentUser.firstName || currentUser.username, text: disc, resolved: false, createdAt: now(), replies: [] };
    await save({ ...post, discussions: [...(post.discussions || []), d] }); setDisc("");
  };
  const toggleResolved = async (id: string) => save({ ...post, discussions: post.discussions.map((d: any) => d.id === id ? { ...d, resolved: !d.resolved } : d) });
  const delDisc = async (id: string) => save({ ...post, discussions: post.discussions.filter((d: any) => d.id !== id) });
  const addReply = async (did: string) => {
    if (!replyText.trim()) return;
    const r = { id: uid(), author: currentUser._id, authorName: currentUser.firstName || currentUser.username, text: replyText, createdAt: now() };
    await save({ ...post, discussions: post.discussions.map((d: any) => d.id === did ? { ...d, replies: [...(d.replies || []), r] } : d) });
    setReplyText(""); setReplyFor(null);
  };
  const delReply = async (did: string, rid: string) => save({ ...post, discussions: post.discussions.map((d: any) => d.id === did ? { ...d, replies: d.replies.filter((r: any) => r.id !== rid) } : d) });

  const answers = post.answers || [];
  const studentAnswers = answers.filter((a: any) => a.authorRole !== "FACULTY");
  const instrAnswers = answers.filter((a: any) => a.authorRole === "FACULTY");
  const btn = "text-sm border border-slate-300 rounded px-2 py-0.5 ml-1";

  const AnswerBlock = ({ a }: { a: any }) => (
    <div className="border-b border-slate-100 py-2">
      <div className="text-sm text-slate-500">{a.authorName} · {a.createdAt} {canManage(a.author) && <>
        <button className={btn} onClick={() => { setEditId(a.id); setEditText(a.text); }}>Edit</button>
        <button className={btn} onClick={() => delAnswer(a.id)}>Delete</button></>}</div>
      {editId === a.id ? (<>
        <Editor value={editText} onChange={(e) => setEditText(e.target.value)} />
        <button className={btn} onClick={() => saveAnswerEdit(a.id)}>Save</button>
      </>) : <div dangerouslySetInnerHTML={{ __html: a.text }} />}
    </div>
  );

  return (
    <div id="wd-post-view">
      {editingPost ? (
        <div className="mb-4">
          <input className="border border-slate-300 rounded w-full px-3 py-2 mb-2" value={pSummary} onChange={(e) => setPSummary(e.target.value)} />
          <Editor value={pDetails} onChange={(e) => setPDetails(e.target.value)} />
          <button className="bg-sky-700 text-white rounded px-3 py-1 mt-2 mr-2" onClick={savePostEdit}>Save</button>
          <button className="border border-slate-300 rounded px-3 py-1" onClick={() => setEditingPost(false)}>Cancel</button>
        </div>
      ) : (
        <div className="mb-4">
          <h3 className="text-2xl font-bold">{post.summary}</h3>
          <div className="text-sm text-slate-500 mb-2">
            {post.views} views · {(post.folders || []).join(", ")} · {post.authorName} ({post.authorRole === "FACULTY" ? "Instructor" : "Student"})
            {canManage(post.author) && <>
              <button className={btn} onClick={() => setEditingPost(true)}>Edit</button>
              <button className={btn} onClick={deletePost}>Delete</button></>}
          </div>
          <div dangerouslySetInnerHTML={{ __html: post.details }} />
        </div>
      )}

      {post.type === "QUESTION" && <>
        <h4 className="font-bold mt-4 border-t pt-3">Students&apos; Answers</h4>
        {studentAnswers.map((a: any) => <AnswerBlock key={a.id} a={a} />)}
        {!isFac && (<div className="my-2"><Editor value={ans} onChange={(e) => setAns(e.target.value)} /><button className="bg-sky-700 text-white rounded px-3 py-1 mt-1" onClick={addAnswer}>Post Answer</button></div>)}

        <h4 className="font-bold mt-4 border-t pt-3">Instructors&apos; Answers</h4>
        {instrAnswers.map((a: any) => <AnswerBlock key={a.id} a={a} />)}
        {isFac && (<div className="my-2"><Editor value={ans} onChange={(e) => setAns(e.target.value)} /><button className="bg-sky-700 text-white rounded px-3 py-1 mt-1" onClick={addAnswer}>Post Answer</button></div>)}
      </>}

      <h4 className="font-bold mt-6 border-t pt-3">Follow-up Discussions</h4>
      <textarea className="border border-slate-300 rounded w-full px-3 py-2 mb-1" placeholder="Start a new follow-up discussion" value={disc} onChange={(e) => setDisc(e.target.value)} />
      <button className="bg-slate-700 text-white rounded px-3 py-1 mb-3" onClick={addDisc}>Start Discussion</button>

      {(post.discussions || []).map((d: any) => (
        <div key={d.id} className="border border-slate-200 rounded p-3 mb-3">
          <div className="text-sm text-slate-500">
            {d.authorName} · {d.createdAt} · <button className={d.resolved ? "text-green-600" : "text-amber-600"} onClick={() => toggleResolved(d.id)}>{d.resolved ? "Resolved" : "Unresolved"}</button>
            {canManage(d.author) && <button className={btn} onClick={() => delDisc(d.id)}>Delete</button>}
          </div>
          <p className="my-1">{d.text}</p>
          <div className="ml-6">
            {(d.replies || []).map((r: any) => (
              <div key={r.id} className="border-l-2 border-slate-200 pl-3 py-1">
                <div className="text-xs text-slate-500">{r.authorName} · {r.createdAt} {canManage(r.author) && <button className={btn} onClick={() => delReply(d.id, r.id)}>Delete</button>}</div>
                <p className="text-sm">{r.text}</p>
              </div>
            ))}
            {replyFor === d.id ? (
              <div className="mt-1">
                <textarea className="border border-slate-300 rounded w-full px-2 py-1" value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                <button className={btn} onClick={() => addReply(d.id)}>Reply</button>
                <button className={btn} onClick={() => setReplyFor(null)}>Cancel</button>
              </div>
            ) : <button className="text-sky-700 text-sm mt-1" onClick={() => { setReplyFor(d.id); setReplyText(""); }}>Reply</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
