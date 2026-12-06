"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Link from "next/link";
import { setCurrentUser } from "../../store/accountReducer";
import * as accountClient from "../../client/account";

export default function Signin() {
  const [credentials, setCredentials] = useState<any>({ username: "", password: "" });
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const field = "w-full border border-slate-300 rounded px-3 py-2 mb-3";
  const signin = async () => {
    try {
      const user = await accountClient.signin(credentials);
      dispatch(setCurrentUser(user));
      router.push("/dashboard");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Unable to sign in");
    }
  };
  return (
    <div id="wd-signin-screen">
      <h3 className="text-lg font-semibold mb-3">Sign in</h3>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <input id="wd-username" className={field} placeholder="username"
        value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} />
      <input id="wd-password" type="password" className={field} placeholder="password"
        value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} />
      <button id="wd-signin-btn" className="w-full bg-red-600 text-white rounded px-3 py-2 mb-3" onClick={signin}>Sign in</button>
      <Link id="wd-signup-link" href="/account/signup" className="text-sky-700">Sign up</Link>
    </div>
  );
}
