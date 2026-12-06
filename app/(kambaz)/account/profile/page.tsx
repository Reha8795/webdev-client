"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store";
import { setCurrentUser } from "../../store/accountReducer";
import * as accountClient from "../../client/account";

export default function Profile() {
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);
  const [profile, setProfile] = useState<any>(currentUser);
  const dispatch = useDispatch();
  const router = useRouter();
  useEffect(() => {
    if (!currentUser) { router.replace("/account/signin"); return; }
    setProfile(currentUser);
  }, [currentUser, router]);
  if (!currentUser || !profile) return null;
  const field = "w-full border border-slate-300 rounded px-3 py-2 mb-3";
  const save = async () => { const u = await accountClient.updateUser(profile); dispatch(setCurrentUser(u)); };
  const signout = async () => { await accountClient.signout(); dispatch(setCurrentUser(null)); router.push("/account/signin"); };
  return (
    <div id="wd-profile-screen">
      <h3 className="text-lg font-semibold mb-3">Profile</h3>
      <input id="wd-username" className={field} value={profile.username || ""} onChange={(e) => setProfile({ ...profile, username: e.target.value })} />
      <input id="wd-firstname" className={field} value={profile.firstName || ""} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
      <input id="wd-lastname" className={field} value={profile.lastName || ""} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
      <input id="wd-email" className={field} value={profile.email || ""} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
      <select id="wd-role" className={field} value={profile.role || "STUDENT"} onChange={(e) => setProfile({ ...profile, role: e.target.value })}>
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button className="w-full bg-sky-700 text-white rounded px-3 py-2 mb-2" onClick={save}>Save</button>
      <button id="wd-signout-btn" className="w-full bg-red-600 text-white rounded px-3 py-2" onClick={signout}>Sign out</button>
    </div>
  );
}
