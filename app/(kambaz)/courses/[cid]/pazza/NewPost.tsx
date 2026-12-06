"use client";
import { useEffect, useState } from "react";
import Editor from "react-simple-wysiwyg";
import { api, REMOTE_SERVER } from "../../../client/axios";

export default function NewPost({ folders, onPost, onCancel }: { folders: any[]; onPost: (p: any) => void; onCancel: () => void }) {
  const [type, setType] = useState("QUESTION");
  const [postTo, setPostTo] = useState("CLASS");
  const [visibleTo, setVisibleTo] = useState<string[]>([]);
  const [selFolders, setSelFolders] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [err, setErr] = useState<string[]>([]);
  useEffect(() => { (async () => { try { setUsers((await api.get(`${REMOTE_SERVER}/api/users`)).data); } catch {} })(); }, []);

  const submit = () => {
    const e: string[] = [];
    if (selFolders.length === 0) e.push("Select at least one folder");
    if (!summary.trim()) e.push("Summary is required");
    if (!details.trim() || details === "<br>") e.push("Details are required");
    setErr(e);
    if (e.length) return;
    onPost({ type, postTo, visibleTo: postTo === "INDIVIDUAL" ? visibleTo : [], folders: selFolders, summary, details });
  };
  const tab = (t: string, label: string) => (
    <button onClick={() => setType(t)} className={"px-4 py-2 rounded-t " + (type === t ? "bg-sky-700 text-white" : "bg-slate-100")}>{label}</button>
  );
  return (
    <div id="wd-new-post">
      <div className="flex gap-1 mb-3">{tab("QUESTION", "Question")}{tab("NOTE", "Note")}</div>

      <div className="mb-3">
        <label className="font-semibold">Post to</label>
        <div className="flex gap-4 mt-1">
          <label><input type="radio" checked={postTo === "CLASS"} onChange={() => setPostTo("CLASS")} /> Entire Class</label>
          <label><input type="radio" checked={postTo === "INDIVIDUAL"} onChange={() => setPostTo("INDIVIDUAL")} /> Individual Students/Instructors</label>
        </div>
        {postTo === "INDIVIDUAL" && (
          <select multiple className="border border-slate-300 rounded w-full mt-2 h-28"
            value={visibleTo} onChange={(e) => setVisibleTo([...e.target.selectedOptions].map((o) => o.value))}>
            {users.map((u) => <option key={u._id} value={u._id}>{u.firstName || u.username} ({u.role})</option>)}
          </select>
        )}
      </div>

      <div className="mb-3">
        <label className="font-semibold">Select Folder(s)</label>
        <div className="flex flex-wrap gap-2 mt-1">
          {folders.map((f) => {
            const on = selFolders.includes(f.name);
            return <button key={f._id} onClick={() => setSelFolders(on ? selFolders.filter((x) => x !== f.name) : [...selFolders, f.name])}
              className={"px-3 py-1 rounded border " + (on ? "bg-sky-700 text-white border-sky-700" : "border-slate-300")}>{f.name}</button>;
          })}
        </div>
      </div>

      <div className="mb-3">
        <label className="font-semibold">Summary</label>
        <input className="border border-slate-300 rounded w-full px-3 py-2" maxLength={100} placeholder="Enter a one line summary, 100 characters or less"
          value={summary} onChange={(e) => setSummary(e.target.value)} />
        <span className="text-xs text-slate-400">{summary.length}/100</span>
      </div>

      <div className="mb-3">
        <label className="font-semibold">Details</label>
        <Editor value={details} onChange={(e) => setDetails(e.target.value)} containerProps={{ style: { minHeight: 140 } }} />
      </div>

      {err.length > 0 && <ul className="text-red-600 mb-2 list-disc ml-5">{err.map((x) => <li key={x}>{x}</li>)}</ul>}
      <div className="flex gap-2">
        <button className="bg-red-600 text-white rounded px-4 py-2" onClick={submit}>Post My {type === "QUESTION" ? "Question" : "Note"}</button>
        <button className="border border-slate-300 rounded px-4 py-2" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
