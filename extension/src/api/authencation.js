import { API_URL } from "../config";
const URL = `${API_URL}/users`;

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

export async function getCurrentUser(){
    const response = await fetch(`${URL}/me`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok){
        throw new Error("Failed to retrive current user");
    }

    return response.json();
}
