import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, Plane, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const authedLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/upload", label: "Upload" },
    { to: "/history", label: "History" }
  ];

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        <span className="brand-mark">
          <Plane size={20} />
        </span>
        <span>TripForge AI</span>
      </Link>

      <button
        className="icon-btn mobile-only"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Toggle menu"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      <nav className={open ? "nav-links open" : "nav-links"}>
        {isAuthenticated ? (
          <>
            {authedLinks.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <span className="user-pill">
              <Sparkles size={16} />
              {user?.name}
            </span>
            <button className="btn ghost" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" onClick={() => setOpen(false)}>
              Login
            </NavLink>
            <Link className="btn primary" to="/register" onClick={() => setOpen(false)}>
              Get started
            </Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Navbar;