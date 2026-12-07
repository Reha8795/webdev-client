const SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "https://kambaz-quizzes-server-kw37.onrender.com";
const SERVER_REPO = "https://github.com/Reha8795/webdev-server";

function Row({ title, href }: { title: string; href: string }) {
  return (
    <div className="my-2">
      <h3 className="text-lg font-bold">{title}</h3>
      <a className="text-sky-700 underline break-all" href={href}>{href}</a>
    </div>
  );
}

export default function Lab6() {
  return (
    <div id="wd-lab6" className="wd-content">
      <h2>Lab 6 — MongoDB</h2>
      <h3 id="wd-name">Reha Bhalchandra Jambavadekar</h3>
      <p><a id="wd-github" href="https://github.com/Reha8795/webdev-client">webdev-client GitHub repository</a></p>
      <p><a id="wd-server-github" href={SERVER_REPO}>webdev-server GitHub repository</a></p>
      <p><a id="wd-server-link" href={SERVER}>Deployed server root (MongoDB)</a></p>
      <hr />
      <Row title="Connection — /lab6/status" href={`${SERVER}/lab6/status`} />
      <Row title="Todos — /lab6/todos" href={`${SERVER}/lab6/todos`} />
      <Row title="Todos — completed filter" href={`${SERVER}/lab6/todos?completed=true`} />
      <Row title="Users — /api/users" href={`${SERVER}/api/users`} />
      <Row title="Users — by role" href={`${SERVER}/api/users?role=FACULTY`} />
      <Row title="Users — by name" href={`${SERVER}/api/users?name=reha`} />
    </div>
  );
}
