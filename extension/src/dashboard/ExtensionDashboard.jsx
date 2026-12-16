export default function ExtensionDashboard({user}){
    const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();

    return(
        <div className="dashboard">
            <header className="dash-header">
                <span className="brand">Prefill</span>
                <span className="avatar" title={`${user.firstName} ${user.lastName}`}>{initials}</span>
            </header>

            <section className="card">
                <h1 className="dash-title">Welcome, {user.firstName}</h1>
                <p className="muted">You're signed in and ready to go.</p>
            </section>

            <section className="card">
                <h2 className="card-title">Account</h2>
                <dl className="info-list">
                    <dt>Name</dt>
                    <dd>{user.firstName} {user.lastName}</dd>
                    <dt>Email</dt>
                    <dd>{user.email}</dd>
                </dl>
            </section>

            <section className="card">
                <h2 className="card-title">Quick actions</h2>
                <p className="muted">Nothing here yet.</p>
            </section>
        </div>
    )
}
