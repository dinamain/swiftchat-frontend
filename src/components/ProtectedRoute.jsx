import { Navigate } from "react-router-dom";

function isTokenExpired(token) {
  try {
    // JWT is 3 parts: header.payload.signature
    const payload = JSON.parse(atob(token.split(".")[1]));
    // exp is in seconds, Date.now() is milliseconds
    return payload.exp * 1000 < Date.now();
  } catch {
    return true; // if decode fails, treat as expired
  }
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access");

  if (!token || isTokenExpired(token)) {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;