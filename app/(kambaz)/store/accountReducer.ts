import { createSlice, PayloadAction } from "@reduxjs/toolkit";
export interface User { _id: string; username: string; firstName?: string; lastName?: string; email?: string; role: string; }
interface AccountState { currentUser: User | null; }
const initialState: AccountState = { currentUser: null };
const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    setCurrentUser: (s, a: PayloadAction<User | null>) => { s.currentUser = a.payload; },
  },
});
export const { setCurrentUser } = accountSlice.actions;
export default accountSlice.reducer;
