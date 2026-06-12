import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function GroupSettings() {
  const { conversationId } = useParams();
  const [details, setDetails] = useState(null);
  const [newName, setNewName] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDetails();
    fetchProfile();
    fetchAllUsers();
  }, []);

  async function fetchProfile() {
    try {
      const response = await api.get("auth/profile/");
      setCurrentUserId(response.data.id);
    } catch (error) {
      console.log("PROFILE ERROR:", error.response?.data);
    }
  }

  async function fetchDetails() {
    try {
      const response = await api.get(`chat/conversations/${conversationId}/details/`);
      setDetails(response.data);
      setNewName(response.data.name || "");
    } catch (error) {
      console.log("DETAILS ERROR:", error.response?.data);
    }
  }

  async function fetchAllUsers() {
    try {
      const response = await api.get("auth/users/");
      setAllUsers(response.data);
    } catch (error) {
      console.log("USERS ERROR:", error.response?.data);
    }
  }

  async function renameGroup() {
    setError("");
    try {
      await api.patch(`chat/conversations/${conversationId}/rename/`, {
        name: newName,
      });
      fetchDetails();
    } catch (err) {
      setError(err.response?.data?.error || "Could not rename group");
    }
  }

  async function addMember(userId) {
    setError("");
    try {
      await api.post(`chat/conversations/${conversationId}/members/`, {
        user_id: userId,
      });
      fetchDetails();
    } catch (err) {
      setError(err.response?.data?.error || "Could not add member");
    }
  }

  async function removeMember(userId) {
    setError("");
    try {
      await api.delete(`chat/conversations/${conversationId}/members/${userId}/`);
      fetchDetails();
    } catch (err) {
      setError(err.response?.data?.error || "Could not remove member");
    }
  }

  async function leaveGroup() {
    setError("");
    try {
      await api.post(`chat/conversations/${conversationId}/leave/`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Could not leave group");
    }
  }
  async function deleteGroup() {
  setError("");
  if (!window.confirm("Are you sure you want to delete this group? This cannot be undone.")) {
    return;
  }
  try {
    await api.delete(`chat/conversations/${conversationId}/delete-group/`);
    navigate("/dashboard");
  } catch (err) {
    setError(err.response?.data?.error || "Could not delete group");
  }
}
async function transferOwnership(newOwnerId) {
  setError("");
  if (!window.confirm("Transfer group ownership to this member?")) {
    return;
  }
  try {
    await api.post(`chat/conversations/${conversationId}/transfer-ownership/`, {
      new_owner_id: newOwnerId,
    });
    fetchDetails();
  } catch (err) {
    setError(err.response?.data?.error || "Could not transfer ownership");
  }
}

  if (!details) return <p>Loading...</p>;

  const memberIds = details.members.map((m) => m.id);
  const nonMembers = allUsers.filter((u) => !memberIds.includes(u.id));
  const isCreatorEmail = details.created_by;
  const isCreator = details.members.find((m) => m.id === currentUserId)?.email === isCreatorEmail;

  return (
    <div>
      <button onClick={() => navigate(`/chat/${conversationId}`)}>← Back to chat</button>
      <h2>Group Settings</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Name</h3>
      {isCreator ? (
        <div>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button onClick={renameGroup}>Rename</button>
        </div>
      ) : (
        <p>{details.name}</p>
      )}
    <h3>Members ({details.member_count})</h3>
<ul>
  {details.members.map((member) => (
    <li key={member.id}>
      {member.email}
      {isCreator && member.email !== isCreatorEmail && (
        <>
          <button onClick={() => removeMember(member.id)} style={{ marginLeft: "8px" }}>
            Remove
          </button>
          <button onClick={() => transferOwnership(member.id)} style={{ marginLeft: "8px" }}>
            Make Owner
          </button>
        </>
      )}
      {member.email === isCreatorEmail && " 👑 (owner)"}
    </li>
  ))}
</ul>
      <h3>Members ({details.member_count})</h3>
      <ul>
        {details.members.map((member) => (
          <li key={member.id}>
            {member.email}
            {isCreator && member.email !== isCreatorEmail && (
              <button onClick={() => removeMember(member.id)} style={{ marginLeft: "8px" }}>
                Remove
              </button>
            )}
            {member.email === isCreatorEmail && " 👑 (owner)"}
          </li>
        ))}
      </ul>

      {isCreator && (
        <>
          <h3>Add Member</h3>
          <ul>
            {nonMembers.map((user) => (
              <li key={user.id}>
                {user.username} ({user.email})
                <button onClick={() => addMember(user.id)} style={{ marginLeft: "8px" }}>
                  Add
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {isCreator && (
  <button onClick={deleteGroup} style={{ marginTop: "20px", color: "red" }}>
    Delete Group
  </button>
)}

{!isCreator && (
  <button onClick={leaveGroup} style={{ marginTop: "20px", color: "red" }}>
    Leave Group
  </button>
)}
    </div>
  );
}

export default GroupSettings;