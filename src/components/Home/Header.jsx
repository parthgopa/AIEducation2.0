import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Mylogo from "../../assets/home.png";
import { useAuth } from "../../context/AuthContext";
import defaultProfile from '../../assets/defaultProfile.jpeg';
// import defaultProfile from '../../assets/bot1.jpg';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [userId, setuserId] = useState(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    setuserId(storedUserId);
  }, []);

  const handleLogout = () => {
    logout();
    setuserId(null); // Clear local state on logout
    setIsProfileOpen(false); // Close the side menu
    navigate("/");
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 h-20 bg-[var(--primary-black)] backdrop-blur-md shadow-lg`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
            <img src={Mylogo} alt="Logo" className="h-12 w-auto mr-4" />
            <h1 className="text-2xl font-bold text-white">
              <span className="text-[var(--accent-teal)]">Meri</span>Shiksha
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <ul className="flex space-x-8 items-center">
              <li>
                <Link
                  to="/"
                  className="text-white hover:text-[var(--accent-teal)] transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/aboutUs"
                  className="text-white hover:text-[var(--accent-teal)] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <a
                  href="https://youtu.be/GNJ-4Oo9gnY?si=OBUYcBt6zUvq9UiH"
                  className="text-white hover:text-[var(--accent-teal)] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  AI Help
                </a>
              </li>

              {/* LOGIC FOR PROFILE CIRCLE */}
              {userId ? (
                <li>
                  <button
                    onClick={() => setIsProfileOpen(true)}
                    className="w-10 aspect-square p-0 unded-full border border-white hover:border-[var(--accent-teal)] overflow-hidden flex items-center justify-center"                  >
                    <img
                      src={currentUser?.photoURL || defaultProfile}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </button>
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="text-white hover:text-[var(--accent-teal)] transition-colors"
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="text-white hover:text-[var(--accent-teal)] transition-colors"
                    >
                      Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white text-2xl"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Navigation Menu (Left/Top) */}
        <div
          className={`md:hidden fixed top-0 right-0 h-full w-64 bg-gradient-to-b from-[#1a1a2e] to-[#16213e] shadow-lg transform ${isMenuOpen ? "translate-x-0" : "translate-x-full"
            } transition-transform duration-300 p-6 z-50`}
        >
          <button
            className="absolute top-4 right-4 text-white text-2xl hover:text-[var(--accent-teal)] transition-colors"
            onClick={() => setIsMenuOpen(false)}
          >
            ✕
          </button>
          <ul className="mt-12 space-y-6 text-center">
            <li>
              <Link
                to="/"
                className="text-white text-lg hover:text-[var(--accent-teal)] transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/aboutUs"
                className="text-white text-lg hover:text-[var(--accent-teal)] transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
            </li>
            <li>
              <a
                href="https://youtu.be/GNJ-4Oo9gnY?si=OBUYcBt6zUvq9UiH"
                className="text-white text-lg hover:text-[var(--accent-teal)] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                AI Help
              </a>
            </li>
            {/* Mobile View Login/Profile logic */}
            {!userId && (
              <>
                <li>
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-white text-lg">Login</Link>
                </li>
                <li>
                  <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="text-white text-lg">Sign Up</Link>
                </li>
              </>
            )}
            {userId && (
              <li>
                <button onClick={() => { setIsMenuOpen(false); setIsProfileOpen(true); }} className="text-white text-lg">My Profile</button>
              </li>
            )}
          </ul>
        </div>
      </header>

      {/* -------------------------------------------------- */}
      {/* RIGHT SIDE PROFILE DRAWER (SETTINGS NAVBAR)        */}
      {/* -------------------------------------------------- */}

      {/* 1. The Backdrop (Dark overlay) */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-[60] transition-opacity duration-300 ${isProfileOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
          }`}
        onClick={() => setIsProfileOpen(false)}
      >
        {/* 2. The Drawer Panel */}
        <div
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the drawer
          className={`absolute top-0 right-0 h-full w-80 bg-[#1a1a2e] shadow-2xl transform transition-transform duration-300 ease-in-out ${isProfileOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">Account</h2>
            <button
              onClick={() => setIsProfileOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              X
            </button>
          </div>

          {/* Drawer Content */}
          <div className="p-6">
            {/* User Info Preview */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[var(--accent-teal)] mb-3">
                <img
                  src={currentUser?.photoURL || defaultProfile}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-white font-semibold">{currentUser?.displayName || "User"}</p>
              <p className="text-gray-400 text-sm">{currentUser?.email}</p>
            </div>

            {/* Menu Items */}
            <ul className="space-y-4">
              <li>
                <Link
                  to="/profile"
                  className="flex items-center text-white hover:text-[var(--accent-teal)] transition-colors"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <span className="mr-3"></span> Profile Settings
                </Link>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="flex items-center text-white hover:text-[var(--accent-teal)] transition-colors"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <span className="mr-3"></span> App Settings
                </Link>


              </li>
              <li>
                <Link
                  to="/history"
                  className="flex items-center text-white hover:text-[var(--accent-teal)] transition-colors"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <span className="mr-3"></span> History
                </Link>
              </li>
              <li className="pt-4 border-t border-gray-700">
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full text-left text-red-400 hover:text-red-300 transition-colors"
                >
                  <span className="mr-3"></span> Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;