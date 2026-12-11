import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Foods from "./pages/Foods.jsx";
import Track from "./pages/Track.jsx";
import AddFood from "./pages/AddFood.jsx";

function Protected({ children, admin }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/foods" replace />;
  return (
    <>
      <Navbar />
      <main className="page">{children}</main>
    </>
  );
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/foods" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/foods" replace /> : <Register />} />
      <Route path="/foods" element={<Protected><Foods /></Protected>} />
      <Route path="/track" element={<Protected><Track /></Protected>} />
      <Route path="/admin" element={<Protected admin><AddFood /></Protected>} />
      <Route path="*" element={<Navigate to={user ? "/foods" : "/login"} replace />} />
    </Routes>
  );
}
