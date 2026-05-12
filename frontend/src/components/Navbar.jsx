import { NavLink } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

export default function Navbar() {
  const auth = useAuth();

  return (
    <header className="navbar">
      <NavLink className="navbar__brand" to="/">
        Movie Review
      </NavLink>
      <nav className="navbar__links" aria-label="Main navigation">
        <NavLink to="/">Home</NavLink>
        {auth?.isAuthenticated ? (
          <>
            <NavLink to="/profile">{auth.user?.username ?? "Profile"}</NavLink>
            <button className="link-button" type="button" onClick={auth.logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
