// src/pages/chat/Chat.jsx
import { useEffect, useRef, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  onSnapshot,
  where,
  or,
} from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import "./Chat.css";

export default function Chat() {
  const { user, profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const bottomRef = useRef(null);
  const unsubRef = useRef(null);

  // Fetch registered users (exclude self)
  useEffect(() => {
    getDocs(collection(db, "users")).then((snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .filter((u) => u.uid !== user.uid);
      setUsers(list);
      setLoadingUsers(false);
    });
  }, [user.uid]);

  // Subscribe to messages when a user is selected
  useEffect(() => {
    if (unsubRef.current) unsubRef.current();
    if (!selectedUser) { setMessages([]); return; }

    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "asc")
    );

    unsubRef.current = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsubRef.current && unsubRef.current();
  }, [selectedUser, user.uid]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedUser) return;
    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    const msgText = text.trim();
    setText("");
    await addDoc(collection(db, "chats", chatId, "messages"), {
      text: msgText,
      senderId: user.uid,
      senderName: profile?.displayName || user.email,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <div className="chat-layout fade-up">
      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
          <span className="online-dot" />
        </div>
        {loadingUsers ? (
          <div className="spinner" style={{ marginTop: 24 }} />
        ) : users.length === 0 ? (
          <p className="chat-empty-users">No other users registered yet.</p>
        ) : (
          <ul className="user-list">
            {users.map((u) => (
              <li
                key={u.uid}
                className={`user-item ${selectedUser?.uid === u.uid ? "active" : ""}`}
                onClick={() => setSelectedUser(u)}
              >
                <div className="user-avatar">{(u.displayName || u.email || "?")[0].toUpperCase()}</div>
                <div>
                  <div className="user-name">{u.displayName || u.email}</div>
                  {u.role === "admin" && <span className="mini-badge">admin</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Chat window */}
      <main className="chat-main">
        {!selectedUser ? (
          <div className="chat-placeholder">
            <span style={{ fontSize: "3rem" }}>💬</span>
            <p>Select a user to start chatting</p>
          </div>
        ) : (
          <>
            <div className="chat-topbar">
              <div className="user-avatar">
                {(selectedUser.displayName || selectedUser.email || "?")[0].toUpperCase()}
              </div>
              <div>
                <div className="chat-partner-name">{selectedUser.displayName || selectedUser.email}</div>
                <div className="chat-partner-email">{selectedUser.email}</div>
              </div>
            </div>

            <div className="messages-area">
              {messages.length === 0 && (
                <p className="no-messages">No messages yet. Say hello! 👋</p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message-bubble ${msg.senderId === user.uid ? "mine" : "theirs"}`}
                >
                  <div className="bubble-text">{msg.text}</div>
                  <div className="bubble-time">
                    {msg.createdAt?.toDate
                      ? msg.createdAt.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : "…"}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <form className="message-input-bar" onSubmit={sendMessage}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Message ${selectedUser.displayName || selectedUser.email}…`}
                autoFocus
              />
              <button type="submit" disabled={!text.trim()}>
                Send ↑
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
