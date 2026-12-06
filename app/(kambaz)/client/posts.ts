import { api, REMOTE_SERVER } from "./axios";
export const fetchPosts = async (cid: string) => (await api.get(`${REMOTE_SERVER}/api/courses/${cid}/posts`)).data;
export const createPost = async (cid: string, post: any) => (await api.post(`${REMOTE_SERVER}/api/courses/${cid}/posts`, post)).data;
export const fetchPost = async (pid: string) => (await api.get(`${REMOTE_SERVER}/api/posts/${pid}`)).data;
export const updatePost = async (post: any) => (await api.put(`${REMOTE_SERVER}/api/posts/${post._id}`, post)).data;
export const deletePost = async (pid: string) => (await api.delete(`${REMOTE_SERVER}/api/posts/${pid}`)).data;
