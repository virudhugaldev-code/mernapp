// Pages/AuthPage.jsx
import { useContext, useState,useEffect} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Styles/authpage.css"; // Assuming you have a CSS file for styling
import { AuthContext } from "../AuthContext";

export default function AuthPage() {
  const baseUrl = import.meta.env.VITE_API_URL;
  const { login } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const next = params.get("next") || "/profile";
  const defaultMode = params.get("mode") || "login";
  
  const [mode, setMode] = useState(defaultMode); // 'login', 'signup', or 'verifyOtp'
  const [form, setForm] = useState({ name: "", email: "", otp: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupStep, setSignupStep] = useState(1); // 1: initial, 2: OTP, 3: password


// useEffect(() => {
//   const params = new URLSearchParams(location.search);
//   const next = params.get("next") || "/profile";

//   // If user comes directly to login (no redirect), replace history state
//   if (!params.get("next")) {
//     window.history.replaceState(null, "", "/login"); 
//   }
// }, []);


  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (newMode) => {
    setMode(newMode);
    setSignupStep(1); // Reset step when switching modes
    setForm({ name: "", email: "", otp: "", password: "" }); // Clear form
    const updated = new URLSearchParams(location.search);
    updated.set("mode", newMode);
    navigate(`?${updated.toString()}`, { replace: true });
  };

  async function handleSignupStep1(e) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email) {
      setError("Please fill in your name and email.");
      return;
    }

    setLoading(true);
    try {
      // Endpoint to request OTP
      const res = await fetch(`${baseUrl}/user/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to send OTP.");
      }

      setSignupStep(2); // Move to OTP verification step
      setError("An OTP has been sent to your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignupStep2(e) {
    e.preventDefault();
    setError("");

    if (!form.otp) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      // Endpoint to verify OTP
      const res = await fetch(`${baseUrl}/user/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, otp: form.otp }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Invalid OTP.");
      }
      
      setSignupStep(3); // Move to password creation step
      setError(""); // Clear error message
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignupStep3(e) {
    e.preventDefault();
    setError("");

    if (!form.password) {
      setError("Please enter a password.");
      return;
    }

    setLoading(true);
    try {
      // Final sign-up endpoint
      const res = await fetch(`${baseUrl}/user/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Sign up failed.");
      }

      const data = await res.json();
      login(data.accessToken);
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    
    if (!form.email || !form.password) {
      setError("Please fill in all required fields");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Login failed");
      }

      const data = await res.json();
      login(data.accessToken);
    navigate(next);    
  } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const renderSignupForm = () => {
    switch (signupStep) {
      case 1:
        return (
          <form onSubmit={handleSignupStep1} className="auth-form">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Name"
              className="auth-input"
            />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              className="auth-input"
            />
            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Sign Up"}
            </button>
          </form>
        );
      case 2:
        return (
          <form onSubmit={handleSignupStep2} className="auth-form">
            <input
              name="otp"
              value={form.otp}
              onChange={handleChange}
              placeholder="Enter OTP"
              className="auth-input"
            />
            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        );
      case 3:
        return (
          <form onSubmit={handleSignupStep3} className="auth-form">
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create Password"
              className="auth-input"
            />
            <button type="submit" disabled={loading}>
              {loading ? "Signing Up..." : "Set Password & Sign Up"}
            </button>
          </form>
        );
      default:
        return null;
    }
  };

  return (
    <div className="auth-container-wrapper">
  <div className="auth-container">
    <div className="auth-tabs">
      <button
        className={mode === "login" ? "active" : ""}
        onClick={() => switchMode("login")}
      >
        Login
      </button>
      <button
        className={mode === "signup" ? "active" : ""}
        onClick={() => switchMode("signup")}
      >
        Sign Up
      </button>
    </div>

    {error && <p className="auth-error">{error}</p>}

    {mode === "login" ? (
      <>
        <form onSubmit={handleLogin} className="auth-form">
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="auth-input"
          />
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="auth-input"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Logging In..." : "Log In"}
          </button>
        </form>
        <p className="auth-switch-text">
          Don’t have an account?{" "}
          <span className="auth-switch-link" onClick={() => switchMode("signup")}>
            Sign up
          </span>
        </p>
      </>
    ) : (
      <>
        {renderSignupForm()}
        <p className="auth-switch-text">
          Already have an account?{" "}
          <span className="auth-switch-link" onClick={() => switchMode("login")}>
            Log in
          </span>
        </p>
      </>
    )}
  </div>
</div>);
}