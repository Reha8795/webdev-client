"use client";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setCurrentUser } from "./store/accountReducer";
import * as accountClient from "./client/account";

export default function Session({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState(true);
  const dispatch = useDispatch();
  useEffect(() => {
    (async () => {
      try { const u = await accountClient.profile(); dispatch(setCurrentUser(u)); } catch { /* not signed in */ }
      setPending(false);
    })();
  }, [dispatch]);
  if (pending) return <div style={{padding:40}}>Loading Kambaz…</div>;
  return <>{children}</>;
}
