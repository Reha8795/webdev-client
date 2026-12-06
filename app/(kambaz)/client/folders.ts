import { api, REMOTE_SERVER } from "./axios";
export const fetchFolders = async (cid: string) => (await api.get(`${REMOTE_SERVER}/api/courses/${cid}/folders`)).data;
export const addFolder = async (cid: string, name: string) => (await api.post(`${REMOTE_SERVER}/api/courses/${cid}/folders`, { name })).data;
export const updateFolder = async (fid: string, name: string) => (await api.put(`${REMOTE_SERVER}/api/folders/${fid}`, { name })).data;
export const deleteFolder = async (fid: string) => (await api.delete(`${REMOTE_SERVER}/api/folders/${fid}`)).data;
