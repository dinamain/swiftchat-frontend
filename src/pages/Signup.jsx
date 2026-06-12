import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSignup() {
    setError("");
    try {
      await axios.post(
        "https://swiftchat-secure-messaging-platform.onrender.com/api/auth/register/",
        { username, email, password }
      );

      // registration successful, redirect to login
      navigate("/");

    } catch (err) {
      console.log("SIGNUP ERROR:", err.response?.data);

      // show first error message from backend
      const data = err.response?.data;
      if (data) {
        const firstKey = Object.keys(data)[0];
        const firstError = Array.isArray(data[firstKey]) ? data[firstKey][0] : data[firstKey];
        setError(firstError);
      } else {
        setError("Something went wrong. Try again.");
      }
    }
  }

  return (
    <div>
      <h1>SwiftChat - Sign Up</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <br /><br />

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      <button onClick={handleSignup}>Sign Up</button>

      <p>
        Already have an account? <Link to="/">Login</Link>
      </p>
    </div>
  );
}

export default Signup;