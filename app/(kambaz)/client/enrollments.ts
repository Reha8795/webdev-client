import { api, REMOTE_SERVER } from "./axios";
export const enroll = async (uid: string, cid: string) =>
  (await api.post(`${REMOTE_SERVER}/api/users/${uid}/courses/${cid}`)).data;
export const unenroll = async (uid: string, cid: string) =>
  (await api.delete(`${REMOTE_SERVER}/api/users/${uid}/courses/${cid}`)).data;
export const myEnrollments = async (uid: string) =>
  (await api.get(`${REMOTE_SERVER}/api/users/${uid}/enrollments`)).data;
