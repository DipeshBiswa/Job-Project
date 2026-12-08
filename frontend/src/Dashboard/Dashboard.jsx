
import { useNavigate, Link } from "react-router-dom";
import { logoutUser } from "../api/authencationApi";
import { getCurrentUser } from "../api/depedencyApi";
import { getProfile } from "../api/profileApi";

import { useEffect, useState } from "react";
import ProfileSetupModal from "./ProfileSetupModal";
import "./dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [profileStatus, setProfileStatus] = useState("loading");
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            try {
                const currentUser = await getCurrentUser();

                if (!active) return;

                setUser(currentUser);

                try {
                    await getProfile();

                    if (active) {
                        setProfileStatus("exists");
                    }

                } catch (error) {
                    if (!active) return;

                    if (error.status === 404) {
                        setProfileStatus("missing");
                        setShowModal(true);
                    } else if (error.status === 401) {
                        navigate("/login", { replace: true });
                    } else {
                        setProfileStatus("error");
                    }
                }

            } catch (error) {
                if (active) {
                    console.error(error.message);
                    navigate("/login", { replace: true });
                }
            }
        }

        loadDashboard();

        return () => {
            active = false;
        };
    }, [navigate]);

    async function logout() {
        try {
            await logoutUser();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    return (
        <div className="app-shell">
            <header className="app-header">
                <Link to="/dashboard" className="site-logo">Prefill</Link>
                <button onClick={logout} className="btn btn-outline btn-sm">
                    Logout
                </button>
            </header>

            <main className="app-main">
                <div className="dashboard-welcome">
                    <h1 className="page-title">User Dashboard</h1>
                    {user && <h2 className="page-subtitle">Welcome, {user.firstName}!</h2>}
                </div>

                <section className="card">
                    <h3 className="card-title">Your profile</h3>

                    {profileStatus === "loading" && (
                        <p className="status-text">Checking your profile...</p>
                    )}

                    {profileStatus === "exists" && (
                        <>
                            <p className="status-text">Your profile has been created.</p>
                            <div className="card-actions">
                                <Link to="/profile" className="btn btn-primary">My Profile</Link>
                            </div>
                        </>
                    )}

                    {profileStatus === "missing" && (
                        <>
                            <p className="status-text">You haven't created a profile yet.</p>
                            <div className="card-actions">
                                <Link to="/profile/setup" className="btn btn-primary">Create Profile</Link>
                            </div>
                        </>
                    )}

                    {profileStatus === "error" && (
                        <p className="error-text">Unable to load your profile. Please refresh.</p>
                    )}
                </section>
            </main>

            {showModal && (
                <ProfileSetupModal
                    onClose={() => setShowModal(false)}
                    onStart={() => navigate("/profile/setup")}
                />
            )}
        </div>
    );
}
;