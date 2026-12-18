import { API_URL } from "../config";
const URL = `${API_URL}/users`

export async function registerUser(user){
    const response = await fetch(`${URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    });
    if(!response.ok){
        const error = await response.json().catch(() => ({}));
        const detail = Array.isArray(error.detail)
            ? error.detail.map((issue) => `${issue.loc.join(".")}: ${issue.msg}`).join("; ")
            : error.detail;
        throw new Error(detail || "Failed to create user");
    }
    return response.json();
}
export async function loginUser(user){
    const response = await fetch(`${URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    });
    if(!response.ok){
        const error = await response.json().catch(() => ({}));
        const detail = Array.isArray(error.detail)
            ? error.detail.map((issue) => `${issue.loc.join(".")}: ${issue.msg}`).join("; ")
            : error.detail;
        throw new Error(detail || "Password Incorrect or Email not found");

    }
    return response.json();

}
export async function logoutUser(){
    const response = await fetch(`${URL}/logout`,{
        method: "POST",
        credentials: "include"
    });
    if (!response.ok){
        throw new Error("Logout failed");
    }
    return response.json();
}
