import { useState, useEffect } from 'react'
import './App.css'
import { getCurrentUser } from './api/authencation';
import Login from './authencation/Login';
import ExtensionDashboard from './dashboard/ExtensionDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() =>{
    getCurrentUser().then(setUser).catch(() => setUser(null))
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="loading">Loading...</p>;
  if(!user) return <Login onLogin={setUser}/>;
  return <ExtensionDashboard user={user}/>
}

export default App
