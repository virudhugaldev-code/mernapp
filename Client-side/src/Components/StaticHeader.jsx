import React from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/staticheader.css";

const StaticHeader = () => {
  const navigate = useNavigate();

  return (
    <header className="static-header">
      <div className="static-header-content">
        {/* 🔙 Back Arrow */}
        <button
          className="static-header-back"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -960 960 960"
            width="28"
            height="28"
            fill="currentColor"
          >
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          </svg>
        </button>

        {/* 🏷️ Logo */}
        <div className="static-header-title">
          <img
            src="/Virudhugal_banner.jpg"
            alt="Virudhugal Logo"
            className="static-virudhugal-logo"
          />
        </div>
      </div>
    </header>
  );
};

export default StaticHeader;
