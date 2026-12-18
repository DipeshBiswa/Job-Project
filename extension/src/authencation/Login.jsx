import { useState } from "react"
import { WEB_URL } from "../config";

import { getCurrentUser, loginUser } from "../api/authencation";


/**
 * Authencation component handles user login functionality.
 *  It provides a form for users to enter their email and password, and upon submission,
 *  it attempts to authenticate the user using the loginUser API function. If successful, 
 * it navigates the user to the dashboard; if not, it displays an error message.
 * @returns 
 */
function Login({onLogin}){

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("")

    const user ={
        email:email,
        password : password
    }

    async function login(e){
        e.preventDefault();
        setError("");
        try{
            await loginUser(user);
            const me = await getCurrentUser();
            onLogin(me);
        }catch(error){
            setError(error.message);

        }

    }


    
    return(
        <div className="auth-page">
            <div className="brand">Prefill</div>

            <div className="auth-card">
                <h1 className="auth-title">Log in</h1>
                <p className="auth-subtitle">Sign in to use Prefill in your browser.</p>

                <form onSubmit={login} className="auth-form">
                    <label htmlFor="email">Email</label>
                    <input type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email" required onChange={(e) => setEmail(e.target.value)}/>

                    <label htmlFor="password">Password</label>
                    <input type="password" id="password" placeholder="Your password" autoComplete="current-password" required onChange={(e) => setPassword(e.target.value)} />

                    {error && <p className="auth-error">{error}</p>}

                    <button type="submit" className="btn btn-primary">Log in</button>
                </form>

                <p className="auth-footer">Don't have an account?{" "}
                <a href={`${WEB_URL}/register`} target="_blank" rel="noreferrer">
                    Sign up
                </a>
                </p>
            </div>
        </div>
    )
}

export default Login
