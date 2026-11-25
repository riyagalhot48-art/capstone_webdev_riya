import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="brand">TiffinBox</Link>
      <nav>
        {user ? (
          <>
            <span className="who">{user.name} <small className="tag">{user.role}</small></span>
            <button className="btn ghost" onClick={async () => { await logout(); nav("/login"); }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="btn">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
