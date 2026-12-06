import Link from "next/link";
export default function Landing() {
  return (
    <div style={{ padding: 40, maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
      <h1>Kambaz Quizzes</h1>
      <p>A learning management system with full Quizzes and Pazza (Q&A) features — built for CS 5610 Web Development.</p>
      <p style={{ marginTop: 24 }}>
        <Link href="/account/signin" style={{ marginRight: 16 }}>Enter Kambaz</Link>
        <Link href="/about">Project Info &amp; Team</Link>
      </p>
    </div>
  );
}
