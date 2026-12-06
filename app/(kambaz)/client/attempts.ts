import { api, REMOTE_SERVER } from "./axios";
export const submitAttempt = async (qid: string, answers: any[]) =>
  (await api.post(`${REMOTE_SERVER}/api/quizzes/${qid}/attempts`, { answers })).data;
export const lastAttempt = async (qid: string) =>
  (await api.get(`${REMOTE_SERVER}/api/quizzes/${qid}/attempts/last`)).data;
export const attemptCount = async (qid: string) =>
  (await api.get(`${REMOTE_SERVER}/api/quizzes/${qid}/attempts/count`)).data;
