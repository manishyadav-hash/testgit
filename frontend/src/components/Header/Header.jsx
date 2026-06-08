import React, { useContext } from "react";
import { Outlet, NavLink } from "react-router-dom";
import TokenContext from "../../context/TokenContext";
import "./header.css";

function Header() {
  const token = localStorage.getItem("authToken");
  const { user } = useContext(TokenContext);

  const logout = () => {
    localStorage.removeItem("authToken");
    window.location.href = "/login";
  };

  return (
    <div>
      <nav className="header bg-gradient-to-r from-blue-600 to-indigo-700 flex justify-between items-center shadow-lg animate-slide-down">
        <div className="logo w-1/4 text-center">
          <NavLink to="/" className="text-white text-2xl font-bold hover:text-blue-200 transition-colors duration-300 transform hover:scale-105">
            📝 Todo App
          </NavLink>
        </div>

        <div className="flex justify-between">
          {token ? (
            <div className="flex items-center justify-center">
              <p className="mr-5 text-white">
                Welcome,{" "}
                <span className="text-xl text-yellow-300 capitalize font-semibold animate-pulse">
                  {user?.name || "User"}
                </span>
              </p>
              <button
                onClick={logout}
                className="logout mr-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md"
              >
                🚪 Logout
              </button>
            </div>
          ) : (
            <ul className="flex justify-end gap-3 w-3/4 pr-6">
              <li>
                <NavLink
                  to="/login"
                  className="text-white hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 hover:bg-white hover:bg-opacity-20"
                >
                  🔐 Login
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/register"
                  className="text-white hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 hover:bg-white hover:bg-opacity-20"
                >
                  📝 Register
                </NavLink>
              </li>
            </ul>
          )}
        </div>
      </nav>

      <Outlet />
    </div>
  );
}

export default Header;
