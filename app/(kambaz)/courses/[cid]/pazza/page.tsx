"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "../../../store";
import * as foldersClient from "../../../client/folders";
import * as postsClient from "../../../client/posts";
import * as coursesClient from "../../../client/courses";
import NewPost from "./NewPost";
import PostView from "./PostView";
import ClassGlance from "./ClassGlance";

function groupLabel(dateStr: string) {
  const d = new Date(dateStr); const today = new Date();
  const sod = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.floor((sod(today) - sod(d)) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return "Last Week";
  const monday = new Date(d); const dow = (d.getDay() + 6) % 7; monday.setDate(d.getDate() - dow);
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
  const fmt = (x: Date) => `${x.getMonth() + 1}/${x.getDate()}`;
  return `${fmt(monday)} - ${fmt(sunday)}`;
}

export default function Pazza() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const isFac = currentUser?.role === "FACULTY";
  const [course, setCourse] = useState<any>(null);
  const [folders, setFolders] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [folderFilter, setFolderFilter] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [mode, setMode] = useState<"glance" | "view" | "new">("glance");
  const [lopsOpen, setLopsOpen] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const load = async () => {
    setFolders(await foldersClient.fetchFolders(cid));
    setPosts(await postsClient.fetchPosts(cid));
  };
  useEffect(() => { (async () => { try { setCourse(await coursesClient.fetchCourse(cid)); } catch {} })(); load(); /* eslint-disable-next-line */ }, [cid, currentUser]);

  const openPost = async (p: any) => { const full = await postsClient.fetchPost(p._id); setSelected(full); setMode("view"); };
  const reloadSelected = async () => { await load(); if (selected) { try { setSelected(await postsClient.fetchPost(selected._id)); } catch { setSelected(null); setMode("glance"); } } };
  const doCreate = async (p: any) => { const created = await postsClient.createPost(cid, p); await load(); openPost(created); };

  let shown = posts;
  if (folderFilter) shown = shown.filter((p) => (p.folders || []).includes(folderFilter));
  if (search.trim()) shown = shown.filter((p) => (p.summary || "").toLowerCase().includes(search.toLowerCase()));
  const groups: Record<string, any[]> = {};
  shown.forEach((p) => { const g = groupLabel(p.createdAt); (groups[g] = groups[g] || []).push(p); });

  return (
    <div id="wd-pazza">
      {/* Pazza Navigation Bar */}
      <div className="flex items-center gap-4 bg-slate-900 text-white px-4 py-2 rounded-t">
        <span className="font-extrabold text-rose-400">pazza</span>
        <span className="font-semibold">{course ? (course.name || course.number) : "Course"}</span>
        <Link href={`/courses/${cid}/pazza`} className="underline font-semibold">Q&amp;A</Link>
        {isFac && <Link href={`/courses/${cid}/pazza/manage`} className="hover:underline">Manage Class</Link>}
        <span className="ml-auto text-sm">{currentUser ? `${currentUser.firstName || currentUser.username} (${currentUser.role === "FACULTY" ? "Instructor" : "Student"})` : ""}</span>
      </div>

      {/* Folder Filters */}
      <div className="flex flex-wrap gap-2 bg-slate-100 px-4 py-2 border-b">
        {folders.map((f) => (
          <button key={f._id} onClick={() => setFolderFilter(folderFilter === f.name ? null : f.name)}
            className={"px-2 py-0.5 rounded text-sm " + (folderFilter === f.name ? "bg-sky-700 text-white font-semibold" : "bg-white border border-slate-300")}>
            {f.name}
          </button>
        ))}
      </div>

      <div className="flex">
        {/* List of Posts Sidebar */}
        {lopsOpen && (
          <div className="w-[320px] shrink-0 border-r border-slate-200 p-2">
            <div className="flex items-center gap-2 mb-2">
              <button title="toggle" onClick={() => setLopsOpen(false)} className="text-slate-500">◀</button>
              <button className="bg-red-600 text-white rounded px-3 py-1 text-sm" onClick={() => setMode("new")}>+ New Post</button>
              <input className="border border-slate-300 rounded px-2 py-1 text-sm flex-1" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {Object.keys(groups).length === 0 && <p className="text-slate-400 text-sm p-2">No posts</p>}
            {Object.entries(groups).map(([label, list]) => (
              <div key={label} className="mb-2">
                <button className="w-full text-left font-semibold text-xs text-slate-500 uppercase py-1" onClick={() => setCollapsed({ ...collapsed, [label]: !collapsed[label] })}>
                  {collapsed[label] ? "▸" : "▾"} {label}
                </button>
                {!collapsed[label] && list.map((p) => (
                  <div key={p._id} onClick={() => openPost(p)}
                    className={"cursor-pointer rounded px-2 py-2 border-b border-slate-100 " + (selected?._id === p._id ? "bg-sky-50" : "hover:bg-slate-50")}>
                    <div className="font-semibold text-sm">{p.summary}</div>
                    <div className="text-xs text-slate-500">{p.authorRole === "FACULTY" ? "Instructor" : "Student"} · {new Date(p.createdAt).toLocaleTimeString()}</div>
                    <div className="text-xs text-slate-400 truncate" dangerouslySetInnerHTML={{ __html: (p.details || "").slice(0, 120) }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        {!lopsOpen && <button className="text-slate-500 p-2" onClick={() => setLopsOpen(true)}>▶</button>}

        {/* Post Screen */}
        <div className="flex-1 p-4">
          {mode === "new" && <NewPost folders={folders} onPost={doCreate} onCancel={() => setMode("glance")} />}
          {mode === "view" && selected && <PostView post={selected} currentUser={currentUser} onChange={reloadSelected} />}
          {mode === "glance" && <ClassGlance posts={posts} />}
        </div>
      </div>
    </div>
  );
}
