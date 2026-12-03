
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("rentchainToken", data.token);
      localStorage.setItem("rentchainUser", JSON.stringify(data.user));
      localStorage.setItem("rentchainLoggedIn", "true");

      alert("Login Successful!");
      navigate("/dashboard");

    } catch (error) {
      console.error(error);
      alert("Backend connection failed. Please check the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h1>RentChain</h1>
      <h2>Welcome Back!</h2>
      <p>Login to your rental account</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>

      <p>Secure Rental Agreement Platform</p>
    </div>
  );
}

export default Login;
