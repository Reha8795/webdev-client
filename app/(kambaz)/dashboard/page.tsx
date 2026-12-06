"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import * as coursesClient from "../client/courses";
import * as enrollmentsClient from "../client/enrollments";

const empty = { name: "", number: "", description: "", startDate: "", endDate: "" };
const field = "w-full border border-slate-300 rounded px-3 py-2 mb-2";

export default function Dashboard() {
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const isFaculty = currentUser?.role === "FACULTY";
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [form, setForm] = useState<any>({ ...empty });
  const [showEnroll, setShowEnroll] = useState(false);

  const loadMine = async () => setMyCourses(await coursesClient.fetchMyCourses());
  const loadEnroll = async () => {
    setAllCourses(await coursesClient.fetchAllCourses());
    if (currentUser) {
      const en = await enrollmentsClient.myEnrollments(currentUser._id);
      setEnrolledIds(en.map((e: any) => e.course));
    }
  };
  useEffect(() => { loadMine(); loadEnroll(); /* eslint-disable-next-line */ }, [currentUser]);

  const addCourse = async () => { if (!form.name.trim()) return; await coursesClient.createCourse(form); setForm({ ...empty }); loadMine(); };
  const updateCourse = async () => { if (!form._id) return; await coursesClient.updateCourse(form); setForm({ ...empty }); loadMine(); };
  const deleteCourse = async (id: string) => { await coursesClient.deleteCourse(id); loadMine(); };
  const enroll = async (cid: string) => { await enrollmentsClient.enroll(currentUser!._id, cid); await loadEnroll(); loadMine(); };
  const unenroll = async (cid: string) => { await enrollmentsClient.unenroll(currentUser!._id, cid); await loadEnroll(); loadMine(); };

  return (
    <div id="wd-dashboard" className="p-1">
      <h1 id="wd-dashboard-title" className="text-3xl font-bold">Dashboard</h1>
      <p className="text-slate-500">{currentUser ? `${currentUser.firstName || currentUser.username} — ${currentUser.role}` : "Not signed in"}</p>
      <hr className="my-3" />

      {isFaculty && (
        <div id="wd-course-form" className="max-w-xl mb-4 border border-slate-200 rounded p-4">
          <h5 className="font-semibold mb-2">{form._id ? "Edit Course" : "New Course"}</h5>
          <input id="wd-course-name" className={field} placeholder="Course Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input id="wd-course-number" className={field} placeholder="Course Number" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          <textarea id="wd-course-description" className={field} placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-2">
            <button id="wd-add-course" className="bg-green-700 text-white rounded px-4 py-2" onClick={addCourse}>Add</button>
            <button id="wd-update-course" className="bg-blue-700 text-white rounded px-4 py-2" onClick={updateCourse}>Update</button>
          </div>
        </div>
      )}

      {!isFaculty && (
        <button className="bg-sky-700 text-white rounded px-4 py-2 mb-4" onClick={() => setShowEnroll(!showEnroll)}>
          {showEnroll ? "My Courses" : "Enroll in Courses"}
        </button>
      )}

      <h2 id="wd-dashboard-published" className="text-xl font-semibold text-slate-600">
        {showEnroll ? "All Courses" : "My Courses"} ({(showEnroll ? allCourses : myCourses).length})
      </h2>
      <hr className="my-3" />
      <div id="wd-dashboard-courses" className="flex flex-wrap gap-5">
        {(showEnroll ? allCourses : myCourses).map((c: any) => {
          const isEnrolled = enrolledIds.includes(c._id);
          return (
            <div key={c._id} className="wd-dashboard-course w-[300px] rounded-lg overflow-hidden border border-slate-200 shadow-sm">
              <Link href={`/courses/${c._id}/home`} className="wd-dashboard-course-link block no-underline text-inherit">
                <div className="h-[130px] bg-sky-700" />
                <div className="p-3">
                  <h5 className="wd-dashboard-course-title font-semibold text-sky-700">{c.name}</h5>
                  <p className="text-sm text-slate-500">{c.number}</p>
                </div>
              </Link>
              <div className="flex gap-2 p-3 pt-0">
                {isFaculty && !showEnroll && <>
                  <button className="border border-slate-300 rounded px-3 py-1" onClick={() => setForm({ ...empty, ...c })}>Edit</button>
                  <button className="bg-red-600 text-white rounded px-3 py-1" onClick={() => deleteCourse(c._id)}>Delete</button>
                </>}
                {!isFaculty && showEnroll && (
                  isEnrolled
                    ? <button className="bg-red-600 text-white rounded px-3 py-1" onClick={() => unenroll(c._id)}>Unenroll</button>
                    : <button className="bg-green-700 text-white rounded px-3 py-1" onClick={() => enroll(c._id)}>Enroll</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
