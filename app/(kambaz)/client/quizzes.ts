import { api, REMOTE_SERVER } from "./axios";
export const fetchQuizzesForCourse = async (cid: string) =>
  (await api.get(`${REMOTE_SERVER}/api/courses/${cid}/quizzes`)).data;
export const createQuiz = async (cid: string, quiz: any) =>
  (await api.post(`${REMOTE_SERVER}/api/courses/${cid}/quizzes`, quiz)).data;
export const fetchQuiz = async (qid: string) =>
  (await api.get(`${REMOTE_SERVER}/api/quizzes/${qid}`)).data;
export const updateQuiz = async (quiz: any) =>
  (await api.put(`${REMOTE_SERVER}/api/quizzes/${quiz._id}`, quiz)).data;
export const deleteQuiz = async (qid: string) =>
  (await api.delete(`${REMOTE_SERVER}/api/quizzes/${qid}`)).data;
export const publishQuiz = async (qid: string, published: boolean) =>
  (await api.put(`${REMOTE_SERVER}/api/quizzes/${qid}/publish`, { published })).data;
