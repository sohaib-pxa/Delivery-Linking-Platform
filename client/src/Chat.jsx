import React, { useState, useRef, useEffect, useCallback } from "react";
import "./Chat.css";

// ─── API base URL ─────────────────────────────────────────────────────────────
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// ─── API helpers ──────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem("token");

const apiGetContacts = async () => {
  const res = await fetch(`${BASE_URL}/api/chat/contacts`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to fetch contacts");
  }
  return res.json();
};

const apiGetMessages = async ({ fromUser, toUser }) => {
  const res = await fetch(`${BASE_URL}/api/chat/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ fromUser, toUser }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to fetch messages");
  }
  return res.json();
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const AttachIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <line x1="22" y1="2" x2="11" y2="13" stroke="white" strokeWidth="2" strokeLinecap="round" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const ResendIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <polyline points="1 4 1 10 7 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.51 15a9 9 0 1 0 .49-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ImageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
    <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
    <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SpinnerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 1s linear infinite" }}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
  </svg>
);

// ─── Avatar component ─────────────────────────────────────────────────────────
function Avatar({ conv, size = 48, onClick, showOnline = true }) {
  const [imgError, setImgError] = useState(false);

  const colorKeys = ["green", "blue", "orange", "purple"];
  const colorHex = { green: "#22c55e", blue: "#3b82f6", orange: "#f97316", purple: "#a855f7" };
  const colorKey = colorKeys[(conv.name?.charCodeAt(0) || 0) % colorKeys.length];
  const initials = (conv.name || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div
      className="ch-avatar-wrap"
      style={{ width: size, height: size, cursor: onClick ? "pointer" : "default" }}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      title={onClick ? `View ${conv.name}'s profile` : undefined}
    >
      {conv.photo && !imgError ? (
        <img
          src={conv.photo}
          alt={conv.name}
          className="ch-avatar-img"
          style={{ width: size, height: size }}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="ch-avatar-fallback"
          style={{
            width: size,
            height: size,
            background: `${colorHex[colorKey]}22`,
            color: colorHex[colorKey],
            fontSize: size * 0.35,
          }}
        >
          {initials}
        </div>
      )}
      {showOnline && conv.online && <span className="ch-online-dot" />}
    </div>
  );
}

// ─── Main Chat Component ──────────────────────────────────────────────────────
export default function Chat({ onNavigate, onBack, currentUserId }) {
  // currentUserId = the logged-in user's ID (pass from parent / auth context)

  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactsError, setContactsError] = useState(null);

  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState(null);

  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewFile, setPreviewFile] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const imgInputRef = useRef(null);

  // ── Scroll to bottom on new messages ────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Fetch contacts on mount ──────────────────────────────────────────────────
  useEffect(() => {
    setContactsLoading(true);
    setContactsError(null);
    apiGetContacts()
      .then((data) => setContacts(data))
      .catch((err) => setContactsError(err.message))
      .finally(() => setContactsLoading(false));
  }, []);

  // ── Navigation ───────────────────────────────────────────────────────────────
  const handleBack = () => {
    if (onBack) onBack();
    else if (onNavigate) onNavigate("dashboard");
  };

  const goToProfile = (userId) => {
    if (!userId) return;
    if (onNavigate) {
      onNavigate("publicProfile", {
        userId,
        publicUserId: userId,
        from: "chat",
      });
    }
  };

  // ── Open a conversation — fetch real messages ────────────────────────────────
  const openConversation = useCallback(
    async (conv) => {
      setActiveConv(conv);
      setMessages([]);
      setInputText("");
      setPreviewFile(null);
      setMessagesLoading(true);
      setMessagesError(null);

      try {
        // fromUser = logged-in user, toUser = the contact
        const data = await apiGetMessages({
          fromUser: currentUserId,
          toUser: conv.userId ?? conv.id,
        });
        setMessages(data);
      } catch (err) {
        setMessagesError(err.message);
      } finally {
        setMessagesLoading(false);
      }
    },
    [currentUserId]
  );

  const closeConversation = () => {
    setActiveConv(null);
    setMessages([]);
    setInputText("");
    setPreviewFile(null);
    setMessagesError(null);
  };

  // ── Messaging ────────────────────────────────────────────────────────────────
  // NOTE: sendMessage is optimistic — it appends locally.
  // Wire it to your sendMessage API endpoint when ready.
  const sendMessage = () => {
    const text = inputText.trim();
    if (!text && !previewFile) return;

    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const newMsg = {
      id: Date.now(),
      fromUser: currentUserId,
      toUser: activeConv?.userId ?? activeConv?.id,
      msg: text || null,
      image: previewFile?.type === "image" ? previewFile.url : null,
      createdAt: new Date().toISOString(),
      _localTime: time,
      _localFile: previewFile,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setPreviewFile(null);

    // TODO: call your sendMessage API here, e.g.:
    // await apiSendMessage({ fromUser: currentUserId, toUser: activeConv.userId, msg: text, image: ... })
  };

  const resendMessage = (msg) => {
    setMessages((prev) => [
      ...prev,
      { ...msg, id: Date.now(), _localTime: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }), resent: true },
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── File handling ─────────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isImage = file.type.startsWith("image/");
    setPreviewFile({ url, name: file.name, type: isImage ? "image" : "file" });
    e.target.value = "";
  };

  // ── Helpers ───────────────────────────────────────────────────────────────────
  const isMyMessage = (msg) => {
    // Support both API shape (fromUser) and local optimistic shape
    return (msg.fromUser ?? msg.from) === currentUserId || msg.from === "me";
  };

  const formatTime = (msg) => {
    if (msg._localTime) return msg._localTime;
    if (msg.createdAt) {
      return new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    if (msg.time) return msg.time;
    return "";
  };

  const getMsgText = (msg) => msg.msg ?? msg.text ?? null;
  const getMsgImage = (msg) => msg.image ?? msg._localFile?.url ?? null;
  const getMsgImageType = (msg) => (msg._localFile?.type === "file" ? "file" : "image");

  const filteredContacts = contacts.filter((c) =>
    (c.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = contacts.filter((c) => c.unread > 0).length;

  // ══════════════════════════════════════════════════════════════════════════════
  // ACTIVE CHAT VIEW
  // ══════════════════════════════════════════════════════════════════════════════
  if (activeConv) {
    return (
      <div className="ch-screen">
        <div className="ch-container">

          {/* Chat header */}
          <div className="ch-chat-header">
            <button className="ch-back-btn" onClick={closeConversation} title="Back">
              <BackIcon />
            </button>

            <Avatar
              conv={activeConv}
              size={40}
              onClick={() => goToProfile(activeConv.userId ?? activeConv.id)}
              showOnline={true}
            />

            <div
              className="ch-chat-info"
              onClick={() => goToProfile(activeConv.userId ?? activeConv.id)}
              style={{ cursor: "pointer" }}
            >
              <div className="ch-chat-name">{activeConv.name}</div>
              <div className="ch-chat-status">
                {activeConv.online ? "● Online" : "Offline"}
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div className="ch-messages">
            <div className="ch-date-sep">TODAY</div>

            {/* Loading state */}
            {messagesLoading && (
              <div className="ch-loading-state">
                <SpinnerIcon />
                <span>Loading messages...</span>
              </div>
            )}

            {/* Error state */}
            {messagesError && !messagesLoading && (
              <div className="ch-error-state">
                <span>⚠ {messagesError}</span>
                <button
                  className="ch-retry-btn"
                  onClick={() => openConversation(activeConv)}
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty state */}
            {!messagesLoading && !messagesError && messages.length === 0 && (
              <div className="ch-empty-messages">
                <span>No messages yet. Say hello! 👋</span>
              </div>
            )}

            {/* Message list */}
            {!messagesLoading &&
              messages.map((msg) => {
                const mine = isMyMessage(msg);
                const imgUrl = getMsgImage(msg);
                const imgType = getMsgImageType(msg);
                const text = getMsgText(msg);

                return (
                  <div key={msg.id ?? msg._id ?? Math.random()} className={`ch-msg ch-msg--${mine ? "me" : "them"}`}>
                    {imgUrl ? (
                      <div className={`ch-bubble ch-bubble--file ${mine ? "ch-bubble--me-file" : "ch-bubble--them-file"}`}>
                        {imgType === "image" ? (
                          <img
                            src={imgUrl}
                            alt="attachment"
                            className="ch-file-img"
                            onClick={() => window.open(imgUrl, "_blank")}
                          />
                        ) : (
                          <div className="ch-file-row">
                            <span className="ch-file-icon"><FileIcon /></span>
                            <span className="ch-file-name">{msg._localFile?.name ?? "File"}</span>
                          </div>
                        )}
                        {text && <p className="ch-file-caption">{text}</p>}
                      </div>
                    ) : (
                      <div className="ch-bubble">{text}</div>
                    )}

                    <div className="ch-msg-meta">
                      <span className="ch-msg-time">{formatTime(msg)}</span>
                      {mine && (
                        <button className="ch-resend-btn" title="Resend" onClick={() => resendMessage(msg)}>
                          <ResendIcon />
                        </button>
                      )}
                      {msg.resent && <span className="ch-resent-label">Resent</span>}
                    </div>
                  </div>
                );
              })}

            <div ref={messagesEndRef} />
          </div>

          {/* File preview strip */}
          {previewFile && (
            <div className="ch-preview-strip">
              {previewFile.type === "image" ? (
                <img src={previewFile.url} alt="preview" className="ch-preview-img" />
              ) : (
                <div className="ch-preview-file">
                  <FileIcon />
                  <span>{previewFile.name}</span>
                </div>
              )}
              <button className="ch-preview-cancel" onClick={() => setPreviewFile(null)}>✕</button>
            </div>
          )}

          {/* Input bar */}
          <div className="ch-input-bar">
            <input type="file" ref={fileInputRef} style={{ display: "none" }}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,image/*"
              onChange={handleFileChange} />
            <input type="file" ref={imgInputRef} style={{ display: "none" }}
              accept="image/*"
              onChange={handleFileChange} />

            <button className="ch-attach-btn" onClick={() => fileInputRef.current?.click()} title="Attach file">
              <AttachIcon />
            </button>
            <button className="ch-img-btn" onClick={() => imgInputRef.current?.click()} title="Send image">
              <ImageIcon />
            </button>

            <div className="ch-input-wrap">
              <textarea
                className="ch-input"
                placeholder="Type a message..."
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            <button
              className="ch-send-btn"
              onClick={sendMessage}
              disabled={!inputText.trim() && !previewFile}
            >
              <SendIcon />
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // CONVERSATION LIST VIEW
  // ══════════════════════════════════════════════════════════════════════════════
  return (
    <div className="ch-screen">
      <div className="ch-container">

        {/* Header */}
        <div className="ch-header">
          <div className="ch-header-left">
            <button className="ch-back-btn" onClick={handleBack}>
              <BackIcon />
            </button>
            <div className="ch-header-info">
              <span className="ch-header-title">Messages</span>
              {!contactsLoading && (
                <span className="ch-header-subtitle">
                  {unreadCount > 0 ? `${unreadCount} unread` : "All read"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="ch-body">

          {/* Search */}
          <div className="ch-search-wrap">
            <span className="ch-search-icon"><SearchIcon /></span>
            <input
              className="ch-search"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ch-section-label">Recent</div>

          {/* Loading contacts */}
          {contactsLoading && (
            <div className="ch-loading-state">
              <SpinnerIcon />
              <span>Loading contacts...</span>
            </div>
          )}

          {/* Error loading contacts */}
          {contactsError && !contactsLoading && (
            <div className="ch-error-state">
              <span>⚠ {contactsError}</span>
              <button
                className="ch-retry-btn"
                onClick={() => {
                  setContactsLoading(true);
                  setContactsError(null);
                  apiGetContacts()
                    .then(setContacts)
                    .catch((e) => setContactsError(e.message))
                    .finally(() => setContactsLoading(false));
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Contact list */}
          {!contactsLoading && !contactsError && (
            <div className="ch-conv-list">
              {filteredContacts.length === 0 && (
                <div className="ch-empty">
                  <div className="ch-empty-icon"><SearchIcon /></div>
                  <span className="ch-empty-title">
                    {contacts.length === 0 ? "No contacts yet" : "No results"}
                  </span>
                  <span className="ch-empty-desc">
                    {contacts.length === 0
                      ? "Your contacts will appear here."
                      : "No conversations match your search."}
                  </span>
                </div>
              )}

              {filteredContacts.map((conv, idx) => (
                <React.Fragment key={conv.id ?? conv._id}>
                  <div className="ch-conv-item">
                    {/* Avatar → public profile */}
                    <Avatar
                      conv={conv}
                      size={50}
                      showOnline={true}
                      onClick={() => goToProfile(conv.userId ?? conv.id)}
                    />

                    {/* Text area → open conversation */}
                    <div className="ch-conv-info" onClick={() => openConversation(conv)}>
                      <div className="ch-conv-row">
                        <span className="ch-conv-name">{conv.name}</span>
                        <span className="ch-conv-time">{conv.time ?? conv.lastMessageAt ?? ""}</span>
                      </div>
                      <div className="ch-conv-preview-row">
                        <span className={`ch-conv-preview ${conv.unread ? "ch-conv-preview--unread" : ""}`}>
                          {conv.lastMessage ?? conv.lastMsg ?? ""}
                        </span>
                        {conv.unread > 0 && (
                          <span className="ch-unread-badge">{conv.unread}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {idx < filteredContacts.length - 1 && <div className="ch-divider" />}
                </React.Fragment>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}