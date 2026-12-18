import { API_URL } from "../config";
const URL = `${API_URL}/users`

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
