import axios from "axios";
import { useState } from "react";
import { useNavigate, Link} from "react-router-dom";
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  async function handleLogin() {
  console.log("LOGIN CLICKED");

  // clear any stale tokens before login
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");

  try {
    const response = await axios.post(
      "https://swiftchat-secure-messaging-platform.onrender.com/api/auth/custom-login/",
      // "http://localhost:8000/api/auth/custom-login/",
      { email, password }
    );

    console.log("SUCCESS", response.data);

    localStorage.setItem("access", response.data.access);
    localStorage.setItem("refresh", response.data.refresh);

    navigate("/dashboard");

  } catch (error) {
    console.log("LOGIN ERROR:", error.response?.data);
  }
}

  return (
    <div>
      <h1>SwiftChat</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <br />
      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <br />
      <br />

      <button onClick={handleLogin}>
        Login
      </button>
      <p>
  Don't have an account? <Link to="/signup">Sign up</Link>
</p>
    </div>
  );
}

export default Login;