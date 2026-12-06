"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import * as coursesClient from "../../client/courses";

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const pathname = usePathname() || "";
  const [course, setCourse] = useState<any>(null);
  useEffect(() => { (async () => { try { setCourse(await coursesClient.fetchCourse(cid)); } catch {} })(); }, [cid]);

  const seg = pathname.split("/").filter(Boolean)[3] || "home";
  const labelFor: Record<string, string> = { home: "Home", modules: "Modules", quizzes: "Quizzes", pazza: "Pazza", assignments: "Assignments", people: "People" };
  const nav = [
    { id: "wd-course-home-link", href: `/courses/${cid}/home`, label: "Home", key: "home" },
    { id: "wd-course-modules-link", href: `/courses/${cid}/modules`, label: "Modules", key: "modules" },
    { id: "wd-course-quizzes-link", href: `/courses/${cid}/quizzes`, label: "Quizzes", key: "quizzes" },
    { id: "wd-course-pazza-link", href: `/courses/${cid}/pazza`, label: "Pazza", key: "pazza" },
    { id: "wd-course-assignments-link", href: `/courses/${cid}/assignments`, label: "Assignments", key: "assignments" },
    { id: "wd-course-people-link", href: `/courses/${cid}/people/table`, label: "People", key: "people" },
  ];
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-bold mb-1">
        {course ? `${course.number} ${course.name}` : "Course"} &gt; {labelFor[seg] || seg}
      </h2>
      <hr className="mb-4" />
      <div className="flex gap-6">
        <nav id="wd-courses-navigation" className="flex flex-col w-[160px] shrink-0">
          {nav.map((n) => {
            const active = (pathname.split("/").filter(Boolean)[3] || "home") === n.key;
            return (
              <Link key={n.id} id={n.id} href={n.href}
                className={"px-3 py-2 border-l-4 " + (active ? "border-red-600 text-slate-900 font-semibold bg-slate-50" : "border-transparent text-sky-700 hover:bg-slate-50")}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
