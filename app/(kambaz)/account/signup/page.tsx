"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Link from "next/link";
import { setCurrentUser } from "../../store/accountReducer";
import * as accountClient from "../../client/account";

export default function Signup() {
  const [user, setUser] = useState<any>({ username: "", password: "", firstName: "", lastName: "", email: "", role: "STUDENT" });
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const field = "w-full border border-slate-300 rounded px-3 py-2 mb-3";
  const signup = async () => {
    try {
      const created = await accountClient.signup(user);
      dispatch(setCurrentUser(created));
      router.push("/dashboard");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Unable to sign up");
    }
  };
  return (
    <div id="wd-signup-screen">
      <h3 className="text-lg font-semibold mb-3">Sign up</h3>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <input id="wd-username" className={field} placeholder="username"
        value={user.username} onChange={(e) => setUser({ ...user, username: e.target.value })} />
      <input id="wd-password" type="password" className={field} placeholder="password"
        value={user.password} onChange={(e) => setUser({ ...user, password: e.target.value })} />
      <input className={field} placeholder="first name"
        value={user.firstName} onChange={(e) => setUser({ ...user, firstName: e.target.value })} />
      <input className={field} placeholder="last name"
        value={user.lastName} onChange={(e) => setUser({ ...user, lastName: e.target.value })} />
      <input className={field} placeholder="email"
        value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} />
      <label className="block text-sm text-slate-600 mb-1">Role</label>
      <select id="wd-role" className={field} value={user.role} onChange={(e) => setUser({ ...user, role: e.target.value })}>
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button id="wd-signup-btn" className="w-full bg-red-600 text-white rounded px-3 py-2 mb-3" onClick={signup}>Sign up</button>
      <Link id="wd-signin-link" href="/account/signin" className="text-sky-700">Sign in</Link>
    </div>
  );
}
