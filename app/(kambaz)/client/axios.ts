import axios from "axios";
export const REMOTE_SERVER =
  process.env.NEXT_PUBLIC_HTTP_SERVER || "https://kambaz-quizzes-server-kw37.onrender.com";
export const api = axios.create({ withCredentials: true });
