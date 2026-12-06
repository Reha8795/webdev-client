"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store";
import * as foldersClient from "../../../../client/folders";

export default function ManageFolders() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const [folders, setFolders] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    if (currentUser && currentUser.role !== "FACULTY") { router.replace(`/courses/${cid}/pazza`); return; }
  }, [currentUser, cid, router]);
  const load = async () => setFolders(await foldersClient.fetchFolders(cid));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [cid]);
  if (!currentUser) return <p>Loading…</p>;
  if (currentUser.role !== "FACULTY") return <p>Instructors only.</p>;

  const add = async () => { if (!newName.trim()) return; await foldersClient.addFolder(cid, newName.trim()); setNewName(""); load(); };
  const delSelected = async () => { for (const id of sel) await foldersClient.deleteFolder(id); setSel([]); load(); };
  const saveEdit = async (id: string) => { await foldersClient.updateFolder(id, editName); setEditId(null); load(); };

  return (
    <div id="wd-manage-folders" className="max-w-xl">
      <div className="flex items-center gap-4 bg-slate-900 text-white px-4 py-2 rounded-t mb-4">
        <span className="font-extrabold text-rose-400">pazza</span>
        <Link href={`/courses/${cid}/pazza`} className="hover:underline">Q&amp;A</Link>
        <span className="underline font-semibold">Manage Class</span>
      </div>
      <h3 className="text-xl font-bold mb-3">Configure Class Folders</h3>

      <div className="flex gap-2 mb-4">
        <input className="border border-slate-300 rounded px-3 py-2 flex-1" placeholder="New folder name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="bg-green-700 text-white rounded px-4 py-2" onClick={add}>Add Folder</button>
      </div>

      <ul className="list-none p-0 border border-slate-200 rounded">
        {folders.map((f) => (
          <li key={f._id} className="flex items-center gap-2 px-3 py-2 border-b border-slate-100">
            <input type="checkbox" checked={sel.includes(f._id)} onChange={(e) => setSel(e.target.checked ? [...sel, f._id] : sel.filter((x) => x !== f._id))} />
            {editId === f._id ? (
              <>
                <input className="border border-slate-300 rounded px-2 py-1 flex-1" value={editName} onChange={(e) => setEditName(e.target.value)} />
                <button className="text-sky-700 text-sm" onClick={() => saveEdit(f._id)}>Save</button>
                <button className="text-slate-500 text-sm" onClick={() => setEditId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span className="flex-1">{f.name}</span>
                <button className="text-sky-700 text-sm" onClick={() => { setEditId(f._id); setEditName(f.name); }}>Edit</button>
              </>
            )}
          </li>
        ))}
      </ul>
      <button className="mt-3 bg-red-600 text-white rounded px-4 py-2 disabled:opacity-50" disabled={sel.length === 0} onClick={delSelected}>Delete selected folders</button>
    </div>
  );
}
