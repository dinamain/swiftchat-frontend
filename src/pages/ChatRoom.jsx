import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function ChatRoom() {
  const { conversationId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [reactions, setReactions] = useState({});
  const [replyTo, setReplyTo] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [forwardingMessage, setForwardingMessage] = useState(null);
  const [showPinnedMessages, setShowPinnedMessages] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState([]);

  const navigate = useNavigate();
  const wsRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    connectWebSocket();
    fetchConversations();
    fetchPinnedMessages();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function connectWebSocket() {
    const token = localStorage.getItem("access");
    const wsUrl = `wss://swiftchat-secure-messaging-platform.onrender.com/ws/chat/${conversationId}/?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => console.log("WebSocket connected");
    ws.onclose = () => console.log("WebSocket disconnected");
    ws.onerror = (e) => console.log("WebSocket error", e);

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);

      if (data.type === "message") {
        setMessages((prev) => [...prev, {
          id: data.id,
          sender: data.sender,
          content: data.content,
          created_at: data.created_at,
          reply_to: data.reply_to || null,
        }]);
      }

      if (data.type === "typing") {
        setTypingUser(data.is_typing ? data.user : null);
      }

      if (data.type === "presence") {
        if (data.status === "online") {
          setOnlineUsers((prev) => [...new Set([...prev, data.user])]);
        } else {
          setOnlineUsers((prev) => prev.filter((u) => u !== data.user));
        }
      }

      if (data.type === "reaction") {
        setReactions((prev) => {
          const msgReactions = { ...(prev[data.message_id] || {}) };

          if (data.action === "added") {
            msgReactions[data.emoji] = (msgReactions[data.emoji] || 0) + 1;
          } else if (data.action === "removed") {
            msgReactions[data.emoji] = Math.max((msgReactions[data.emoji] || 1) - 1, 0);
            if (msgReactions[data.emoji] === 0) delete msgReactions[data.emoji];
          }

          return { ...prev, [data.message_id]: msgReactions };
        });
      }
    };
  }

  async function fetchMessages() {
    try {
      const response = await api.get(`chat/conversations/${conversationId}/messages/`);
      setMessages(response.data.results.reverse());
    } catch (error) {
      console.log("MESSAGES ERROR:", error.response?.data);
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

  async function fetchPinnedMessages() {
    try {
      const response = await api.get(`chat/conversations/${conversationId}/pinned/`);
      setPinnedMessages(response.data);
    } catch (error) {
      console.log("PINNED ERROR:", error.response?.data);
    }
  }

  function sendMessage() {
    if (!newMessage.trim()) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({
      type: "message",
      message: newMessage,
      reply_to_id: replyTo ? replyTo.id : null,
    }));

    setNewMessage("");
    setReplyTo(null);
  }

  function handleTyping(e) {
    setNewMessage(e.target.value);
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({ type: "typing", is_typing: true }));

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      wsRef.current?.send(JSON.stringify({ type: "typing", is_typing: false }));
    }, 2000);
  }

  async function toggleReaction(messageId, emoji) {
    try {
      await api.post(`chat/messages/${messageId}/react/`, { emoji });
    } catch (error) {
      console.log("REACTION ERROR:", error.response?.data);
    }
  }

  async function forwardMessage(targetConversationId) {
    try {
      await api.post(`chat/messages/${forwardingMessage.id}/forward/`, {
        conversation_id: targetConversationId,
      });
      setForwardingMessage(null);
      alert("Message forwarded!");
    } catch (error) {
      console.log("FORWARD ERROR:", error.response?.data);
      alert("Could not forward message");
    }
  }

  async function togglePin(messageId) {
    try {
      await api.post(`chat/messages/${messageId}/pin/`);
      fetchPinnedMessages();
    } catch (error) {
      console.log("PIN ERROR:", error.response?.data);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") sendMessage();
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => navigate("/dashboard")}>← Back</button>
        <button onClick={() => navigate(`/chat/${conversationId}/settings`)}>⚙️ Settings</button>
        <h2>Conversation #{conversationId}</h2>
        <button onClick={() => setShowPinnedMessages(!showPinnedMessages)}>
          {showPinnedMessages ? "Hide Pinned" : `Show Pinned (${pinnedMessages.length})`}
        </button>
        {onlineUsers.length > 0 && (
          <span style={{ fontSize: "12px", color: "green" }}>
            🟢 {onlineUsers.join(", ")} online
          </span>
        )}
      </div>

      {/* Pinned messages section */}
      {showPinnedMessages && (
        <div style={{ background: "#2a2a2a", padding: "10px", borderRadius: "4px", marginBottom: "4px" }}>
          <h4>Pinned Messages</h4>
          {pinnedMessages.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#888" }}>No pinned messages.</p>
          ) : (
            pinnedMessages.map((msg) => (
              <div key={msg.id} style={{ fontSize: "13px", padding: "4px 0", borderBottom: "1px solid #444" }}>
                <strong>{msg.sender}</strong>: {msg.content}
                <button onClick={() => togglePin(msg.id)} style={{ marginLeft: "8px" }}>
                  Unpin
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reply preview */}
      {replyTo && (
        <div style={{ background: "#333", padding: "8px", borderRadius: "4px", marginBottom: "4px", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: "13px" }}>
            Replying to <strong>{replyTo.sender}</strong>: {replyTo.content}
          </span>
          <button onClick={() => setReplyTo(null)}>✕</button>
        </div>
      )}

      {/* Messages */}
      <div style={{ border: "1px solid #ccc", height: "400px", overflowY: "scroll", padding: "10px" }}>
        {messages.length === 0 ? (
          <p>No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} style={{ marginBottom: "10px" }}>
              {msg.reply_to && (
                <div style={{ fontSize: "12px", color: "#888", borderLeft: "2px solid #888", paddingLeft: "6px", marginBottom: "2px" }}>
                  Replying to <strong>{msg.reply_to.sender}</strong>: {msg.reply_to.content}
                </div>
              )}

              <strong>{msg.sender}</strong>: {msg.content}
              <span style={{ fontSize: "12px", color: "#888", marginLeft: "8px" }}>
                {new Date(msg.created_at).toLocaleTimeString()}
              </span>

              <div style={{ marginTop: "4px" }}>
                <button onClick={() => toggleReaction(msg.id, "👍")} style={{ marginRight: "4px" }}>
                  👍 {reactions[msg.id]?.["👍"] || ""}
                </button>
                <button onClick={() => toggleReaction(msg.id, "❤️")} style={{ marginRight: "4px" }}>
                  ❤️ {reactions[msg.id]?.["❤️"] || ""}
                </button>
                <button onClick={() => toggleReaction(msg.id, "🔥")} style={{ marginRight: "4px" }}>
                  🔥 {reactions[msg.id]?.["🔥"] || ""}
                </button>
                <button onClick={() => setReplyTo({ id: msg.id, sender: msg.sender, content: msg.content })} style={{ marginRight: "4px" }}>
                  ↩️ Reply
                </button>
                <button onClick={() => setForwardingMessage(msg)} style={{ marginRight: "4px" }}>
                  ➡️ Forward
                </button>
                <button onClick={() => togglePin(msg.id)}>
                  📌 Pin
                </button>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator */}
      {typingUser && (
        <p style={{ fontSize: "12px", color: "#888" }}>{typingUser} is typing...</p>
      )}

      {/* Input row */}
      <div style={{ marginTop: "10px", display: "flex", gap: "8px" }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={handleTyping}
          onKeyDown={handleKeyDown}
          style={{ flex: 1 }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      {/* Forward modal */}
      {forwardingMessage && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.6)", display: "flex",
          alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div style={{ background: "#222", padding: "20px", borderRadius: "8px", minWidth: "300px" }}>
            <h3>Forward message to:</h3>
            <p style={{ fontSize: "13px", color: "#888" }}>{forwardingMessage.content}</p>

            <ul style={{ listStyle: "none", padding: 0 }}>
              {conversations.map((conv) => (
                <li
                  key={conv.id}
                  onClick={() => forwardMessage(conv.id)}
                  style={{ cursor: "pointer", padding: "8px 0", borderBottom: "1px solid #444" }}
                >
                  {conv.is_group ? "👥" : "💬"} {conv.is_group ? conv.name : (conv.other_user?.username || "Direct chat")}
                </li>
              ))}
            </ul>

            <button onClick={() => setForwardingMessage(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatRoom;