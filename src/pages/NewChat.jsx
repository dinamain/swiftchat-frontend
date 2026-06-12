import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function NewChat() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, [search]);

  async function fetchUsers() {
    try {
      const response = await api.get(`auth/users/?q=${search}`);
      setUsers(response.data);
    } catch (error) {
      console.log("USERS ERROR:", error.response?.data);
    }
  }

  async function startChat(userId) {
    try {
      const response = await api.post("chat/conversations/", {
        is_group: false,
        member_ids: [userId],
      });

      // navigate to the new conversation
      navigate(`/chat/${response.data.id}`);
    } catch (error) {
      console.log("START CHAT ERROR:", error.response?.data);

      // if conversation already exists, backend might reject - handle gracefully
      alert(error.response?.data?.non_field_errors?.[0] || "Could not start chat");
    }
  }

  return (
    <div>
      <button onClick={() => navigate("/dashboard")}>← Back</button>
      <h2>Start New Chat</h2>

      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <ul>
        {users.map((user) => (
          <li
            key={user.id}
            onClick={() => startChat(user.id)}
            style={{ cursor: "pointer", padding: "8px 0" }}
          >
            👤 {user.username} ({user.email})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default NewChat;