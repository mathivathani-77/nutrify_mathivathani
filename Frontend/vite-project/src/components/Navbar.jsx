import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <span className="brand">Nutrify</span>
      <nav>
        <NavLink to="/foods">Foods</NavLink>
        <NavLink to="/track">My day</NavLink>
        {user.role === "admin" && <NavLink to="/admin">Add food</NavLink>}
      </nav>
      <button className="btn-ghost" onClick={() => { logout(); nav("/login"); }}>Log out</button>
    </header>
  );
}