import { api, REMOTE_SERVER } from "./axios";
const USERS = `${REMOTE_SERVER}/api/users`;
export const signup = async (user: any) => (await api.post(`${USERS}/signup`, user)).data;
export const signin = async (c: any) => (await api.post(`${USERS}/signin`, c)).data;
export const signout = async () => (await api.post(`${USERS}/signout`)).data;
export const profile = async () => (await api.post(`${USERS}/profile`)).data;
export const updateUser = async (u: any) => (await api.put(`${USERS}/${u._id}`, u)).data;
