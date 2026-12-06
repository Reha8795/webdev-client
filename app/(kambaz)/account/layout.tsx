"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "../store";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const cls = "pb-2 text-sky-700 hover:border-b-2 hover:border-sky-700";
  return (
    <div id="wd-account-screen" className="max-w-md">
      <h2 className="text-2xl font-bold mb-3">Account</h2>
      <nav id="wd-account-navigation" className="flex gap-4 border-b border-slate-200 mb-4">
        {!currentUser && <Link href="/account/signin" className={cls}>Signin</Link>}
        {!currentUser && <Link href="/account/signup" className={cls}>Signup</Link>}
        {currentUser && <Link href="/account/profile" className={cls}>Profile</Link>}
      </nav>
      <div>{children}</div>
    </div>
  );
}
