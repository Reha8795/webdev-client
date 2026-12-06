import { api, REMOTE_SERVER } from "./axios";
const COURSES = `${REMOTE_SERVER}/api/courses`;
export const fetchMyCourses = async () => (await api.get(COURSES)).data;
export const fetchAllCourses = async () => (await api.get(`${COURSES}/all`)).data;
export const createCourse = async (c: any) => (await api.post(COURSES, c)).data;
export const updateCourse = async (c: any) => (await api.put(`${COURSES}/${c._id}`, c)).data;
export const deleteCourse = async (id: string) => (await api.delete(`${COURSES}/${id}`)).data;
export const fetchCourse = async (id: string) => (await api.get(`${COURSES}/${id}`)).data;
