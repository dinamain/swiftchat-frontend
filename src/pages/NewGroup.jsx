import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function NewGroup() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");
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

  function toggleUser(userId) {
    setSelected((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }

  async function createGroup() {
    setError("");

    if (!groupName.trim()) {
      setError("Group name is required.");
      return;
    }

    if (selected.length < 1) {
      setError("Select at least one member.");
      return;
    }

    try {
      const response = await api.post("chat/conversations/", {
        is_group: true,
        name: groupName,
        member_ids: selected,
      });

      navigate(`/chat/${response.data.id}`);
    } catch (err) {
      console.log("CREATE GROUP ERROR:", err.response?.data);
      const data = err.response?.data;
      const firstKey = data ? Object.keys(data)[0] : null;
      setError(firstKey ? (Array.isArray(data[firstKey]) ? data[firstKey][0] : data[firstKey]) : "Could not create group");
    }
  }

  return (
    <div>
      <button onClick={() => navigate("/dashboard")}>← Back</button>
      <h2>Create Group</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <input
        type="text"
        placeholder="Group name"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
      />

      <br /><br />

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
            onClick={() => toggleUser(user.id)}
            style={{
              cursor: "pointer",
              padding: "8px 0",
              fontWeight: selected.includes(user.id) ? "bold" : "normal",
            }}
          >
            {selected.includes(user.id) ? "✅" : "👤"} {user.username} ({user.email})
          </li>
        ))}
      </ul>

      <button onClick={createGroup}>Create Group ({selected.length} selected)</button>
    </div>
  );
}

export default NewGroup;