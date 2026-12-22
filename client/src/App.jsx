import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LogoutCurve } from 'iconsax-reactjs';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Tasks from './pages/Tasks';

export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p className="container page muted">Loading...</p>;

  return (
    <>
      <header className="header">
        <div className="container">
          <Link to="/" className="logo">Carnet</Link>
          {user && (
            <span className="header-user">
              {user.name}
              <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
                <LogoutCurve size={20} />
              </button>
            </span>
          )}
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={user ? <Tasks /> : <Navigate to="/login" replace />} />
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
