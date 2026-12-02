import axios from "axios";
 
function authHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem("tkn")}` };
}


// GET Get Follow Suggestions
// q (optional) is forwarded so the backend can search by name/username when it supports it
export async function getFollowSuggestions(limit = 5, q?: string) {
  const { data } = await  axios.get(`${import.meta.env.VITE_BASE_URL}/users/suggestions`, {
    headers: authHeaders(),
    params: { limit, ...(q ? { q } : {}) },
  });
  return data;
}
 
// PUT Follow/Unfollow User
export async function followUnfollowUser(userId: string) {
  const { data } = await  axios.put(`${import.meta.env.VITE_BASE_URL}/users/${userId}/follow`, null, {
    headers: authHeaders(),
  });
  return data;
}
