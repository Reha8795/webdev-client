export default function ClassGlance({ posts }: { posts: any[] }) {
  const total = posts.length;
  const unanswered = posts.filter((p) => p.type === "QUESTION" && (p.answers?.length ?? 0) === 0).length;
  const instrResponses = posts.reduce((n, p) => n + (p.answers || []).filter((a: any) => a.authorRole === "FACULTY").length, 0);
  const studResponses = posts.reduce((n, p) => n + (p.answers || []).filter((a: any) => a.authorRole !== "FACULTY").length, 0);
  const students = new Set(posts.filter((p) => p.authorRole !== "FACULTY").map((p) => p.author)).size;
  const Card = ({ n, label }: { n: number | string; label: string }) => (
    <div className="border border-slate-200 rounded p-4 text-center w-40">
      <div className="text-3xl font-bold text-sky-700">{n}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
  return (
    <div id="wd-class-glance">
      <h3 className="text-xl font-bold mb-3">Class at a Glance</h3>
      <div className="flex flex-wrap gap-3">
        <Card n={"No unread"} label="Unread posts" />
        <Card n={unanswered || "No"} label="Unanswered questions" />
        <Card n={total} label="Total posts" />
        <Card n={instrResponses} label="Instructor responses" />
        <Card n={studResponses} label="Student responses" />
        <Card n={students} label="Students participating" />
      </div>
    </div>
  );
}
