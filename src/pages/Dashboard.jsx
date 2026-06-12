import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    fetchConversations();
  }, []);

  async function fetchProfile() {
    try {
      const response = await api.get("auth/profile/");
      setUser(response.data);
    } catch (error) {
      console.log("PROFILE ERROR:", error.response?.data);
      if (error.response?.status === 401) {
        navigate("/");
      }
    }
  }

  async function fetchConversations() {
    try {
      const response = await api.get("chat/conversations/list/");
      setConversations(response.data);
    } catch (error) {
      console.log("CONVERSATIONS ERROR:", error.response?.data);
    }
  }

      async function handleLogout() {
    try {
      const refresh = localStorage.getItem("refresh");
      await api.post("auth/logout/", { refresh });
    } catch (error) {
      console.log("LOGOUT ERROR:", error.response?.data);
    } finally {
      // always clear tokens and redirect even if API call fails
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      navigate("/");
    }
  }

  function getConversationName(conv) {
    if (conv.is_group) return conv.name;
    return conv.other_user ? conv.other_user.username : "Direct chat";
}

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Dashboard</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>
      {user ? (
        <p>Email: {user.email}</p>
      ) : (
        <p>Loading...</p>
      )}

      <h2>Your Conversations</h2>
<button onClick={() => navigate("/new-chat")}>+ New Chat</button>
<button onClick={() => navigate("/new-group")}>+ New Group</button>
      {conversations.length === 0 ? (
        <p>No conversations yet.</p>
      ) : (
        <ul>
          {conversations.map((conv) => (
      <li
        key={conv.id}
        onClick={() => navigate(`/chat/${conv.id}`)}
        style={{ cursor: "pointer" }}
      >
        {conv.is_group ? "👥" : "💬"} {getConversationName(conv)}
      </li>
    ))}
        </ul>
      )}
    </div>
  );
}

export default Dashboard;