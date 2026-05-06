import React, { useState, useRef, useEffect, useCallback } from "react";
import { io } from "socket.io-client";
import {
  ArrowLeft, Search, Paperclip, Send, RefreshCw, Image as ImageIconLucide,
  Loader2, MapPin,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import ConfirmDialog from "./ConfirmDialog";
import { toastError } from "./services/toastService";
import {
  getContacts as apiGetContacts,
  getMessages as apiGetMessages,
  sendMessage as apiSendMessage,
  deleteContacts as apiDeleteContacts,
  uploadImage as apiUploadImage,
  uploadFile as apiUploadFile,
  SOCKET_URL,
} from "./services/chatService";
import "./Chat.css";

// ─── Token helper (for socket auth only) ────────────────────────────────────
const getToken = () => localStorage.getItem("token");

// ─── Normalize API contact → flat conv shape ─────────────────────────────────
const normalizeContact = (c) => {
  const rel = c.contactRel ?? {};
  const name =
    rel.individual?.full_Name ??
    rel.business?.business_Name ??
    "Unknown";
  const rawLocation =
    rel.individual?.location ??
    rel.business?.locations ??
    "";
  const location = String(rawLocation || "").split(/[,;]/)[0].trim();
  const rawPhoto = rel.profile_Photo ?? null;
  const photo = rawPhoto
    ? `${SOCKET_URL}/${rawPhoto}`.replace(/([^:]\/)\/+/g, "$1")
    : null;

  return {
    id: c.id,                    // contact row id
    userId: parseInt(rel.id, 10), // always integer — prevents === type mismatch with socket data
    name,
    location,
    photo,
    type: rel.type,   // "INDIVIDUAL" | "BUSINESS"
    online: false,    // updated via socket events
    unread: 0,
    lastMessage: null,
  };
};

const getAttachmentNameFromPath = (pathValue) => {
  if (!pathValue) return "File";

  try {
    const url = new URL(pathValue, window.location.origin);
    const encodedName = url.searchParams.get("name");
    if (encodedName) return decodeURIComponent(encodedName);
  } catch {
    const queryIndex = pathValue.indexOf("?");
    if (queryIndex >= 0) {
      const params = new URLSearchParams(pathValue.slice(queryIndex + 1));
      const encodedName = params.get("name");
      if (encodedName) return decodeURIComponent(encodedName);
    }
  }

  return pathValue.split("/").pop() || "File";
};

const getAttachmentKind = (pathValue, fallbackKind = "file") => {
  if (!pathValue) return fallbackKind;

  const basePath = String(pathValue).split("?")[0].toLowerCase();
  if (basePath.match(/\.(png|jpe?g|gif|webp|bmp|avif|svg)$/)) return "image";
  if (basePath.endsWith(".pdf")) return "pdf";
  return "file";
};

const AttachmentBadge = ({ kind }) => {
  if (kind === "image") return <span className="ch-attachment-badge ch-attachment-badge--image">Photo</span>;
  if (kind === "pdf") return <span className="ch-attachment-badge ch-attachment-badge--pdf">PDF</span>;
  return <span className="ch-attachment-badge ch-attachment-badge--file">File</span>;
};

const AttachmentIcon = ({ kind }) => {
  if (kind === "image") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
        <path d="M21 16l-5.5-5.5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === "pdf") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 15h8M8 18h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const AttachmentBubble = ({ kind, name, url }) => {
  if (kind === "image") {
    return (
      <div className="ch-attachment-card ch-attachment-card--image" onClick={() => window.open(url, "_blank")} role="button" tabIndex={0}>
        <img src={url} alt={name} className="ch-attachment-photo" />
        <div className="ch-attachment-meta">
          <AttachmentBadge kind={kind} />
          <span className="ch-attachment-name">{name}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`ch-attachment-card ch-attachment-card--${kind}`} onClick={() => window.open(url, "_blank")} role="button" tabIndex={0}>
      <div className="ch-attachment-icon-wrap">
        <AttachmentIcon kind={kind} />
      </div>
      <div className="ch-attachment-body">
        <AttachmentBadge kind={kind} />
        <span className="ch-attachment-name">{name}</span>
        <span className="ch-attachment-hint">
          {kind === "pdf" ? "Open PDF document" : "Open file attachment"}
        </span>
      </div>
    </div>
  );
};

// ─── Icons: imported from lucide-react ────────────────────────────────────────
// ArrowLeft, Search, Paperclip, Send, RefreshCw, ImageIconLucide, Loader2, MapPin

// ─── Avatar component ─────────────────────────────────────────────────────────
function Avatar({ conv, size = 48, onClick, showOnline = true }) {
  const [imgError, setImgError] = useState(false);

  const colorKeys = ["green", "blue", "orange", "purple"];
  const colorHex = { green: "var(--app-green)", blue: "var(--app-green)", orange: "#f97316", purple: "#a855f7" };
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
  const [selectedContactIds, setSelectedContactIds] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteTargetIds, setDeleteTargetIds] = useState([]);

  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const imgInputRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const selectAllRef = useRef(null);
  const activeConvRef = useRef(null);  // mirrors activeConv without causing socket reconnect
  const onlineUsersRef = useRef(new Set()); // Track online user IDs globally

  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  // ── Keep ref in sync so socket handlers always read the latest activeConv ───
  useEffect(() => {
    activeConvRef.current = activeConv;
  }, [activeConv]);

  // ── Socket.IO Connection ────────────────────────────────────────────────────
  // IMPORTANT: activeConv is NOT in the dependency array.
  // We use activeConvRef instead so handlers always see the latest value
  // without tearing down and rebuilding the socket on every conversation open.
  useEffect(() => {
    if (!currentUserId) return;

    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: { token: getToken() },
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      // Always send as integer — parent may pass userId as string from JWT/localStorage
      socket.emit("join", parseInt(currentUserId, 10));
    });

    // ── Initial online users list ──────────────────────────────────────────
    socket.on("online_users", ({ users }) => {
      onlineUsersRef.current = new Set(users);
      console.log("[online_users] Received:", users, "types:", users.map(u => typeof u));
      setContacts((prev) =>
        prev.map((c) => {
          const isOnline = users.includes(c.userId);
          console.log(`[online_users] Contact userId=${c.userId} (${typeof c.userId}) online=${isOnline}`);
          return {
            ...c,
            online: isOnline
          };
        })
      );
    });

    // ── Incoming message ────────────────────────────────────────────────────
    socket.on("receive_message", (message) => {
      const conv = activeConvRef.current;
      // Use == (loose) to handle string vs number mismatch between sources
      const senderId = message.fromUser;

      console.log("[receive_message]", { senderId, convUserId: conv?.userId, convId: conv?.id });

      // eslint-disable-next-line eqeqeq
      if (conv && (conv.userId == senderId || conv.id == senderId)) {
        // Currently viewing this conversation → append message
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      } else {
        // Conversation is in the background → increment unread badge
        setContacts((prev) =>
          prev.map((c) =>
            // eslint-disable-next-line eqeqeq
            c.userId == senderId
              ? { ...c, unread: (c.unread || 0) + 1, lastMessage: message.msg || "📎 Attachment" }
              : c
          )
        );
      }
    });

    // ── Sender confirmation ─────────────────────────────────────────────────
    socket.on("message_sent", (message) => {
      setMessages((prev) =>
        prev.map((m) => (m._pending && m.id === message.id ? { ...message, _pending: false } : m))
      );
    });

    // ── Typing indicators ───────────────────────────────────────────────────
    socket.on("typing", ({ fromUser }) => {
      const conv = activeConvRef.current;
      // eslint-disable-next-line eqeqeq
      if (conv && (conv.userId == fromUser || conv.id == fromUser)) {
        setOtherUserTyping(true);
      }
    });

    socket.on("stop_typing", ({ fromUser }) => {
      const conv = activeConvRef.current;
      if (conv && (conv.userId == fromUser || conv.id == fromUser)) {
        setOtherUserTyping(false);
      }
    });

    // ── Presence ────────────────────────────────────────────────────────────
    socket.on("user_online", ({ userId }) => {
      onlineUsersRef.current.add(userId);
      console.log("[user_online] User", userId, `(${typeof userId})`, "is now online. Set:", Array.from(onlineUsersRef.current));
      setContacts((prev) =>
        // eslint-disable-next-line eqeqeq
        prev.map((c) => {
          const shouldUpdate = c.userId == userId;
          console.log(`[user_online] Contact userId=${c.userId} (${typeof c.userId}) matches=${shouldUpdate}`);
          return shouldUpdate ? { ...c, online: true } : c;
        })
      );
      setActiveConv((prev) =>
        // eslint-disable-next-line eqeqeq
        prev && prev.userId == userId ? { ...prev, online: true } : prev
      );
    });

    socket.on("user_offline", ({ userId }) => {
      onlineUsersRef.current.delete(userId);
      console.log("[user_offline] User", userId, "is now offline");
      setContacts((prev) =>
        // eslint-disable-next-line eqeqeq
        prev.map((c) => (c.userId == userId ? { ...c, online: false } : c))
      );
      setActiveConv((prev) =>
        // eslint-disable-next-line eqeqeq
        prev && prev.userId == userId ? { ...prev, online: false } : prev
      );
    });

    socket.on("disconnect", () => console.log("Socket disconnected"));
    socket.on("connect_error", (err) => console.error("Socket error:", err));

    return () => {
      socket.disconnect();
    };
  }, [currentUserId]); // ← only reconnect when the logged-in user changes

  // ── Scroll to bottom on new messages ────────────────────────────────────────
  useEffect(() => {
    // Use a small timeout to ensure DOM has painted before scrolling
    const t = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(t);
  }, [messages]);

  // ── Scroll to bottom instantly when opening a conversation ──────────────────
  useEffect(() => {
    if (!messagesLoading && activeConv) {
      messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [messagesLoading, activeConv]);

  // ── Fetch contacts on mount ──────────────────────────────────────────────────
  useEffect(() => {
    setContactsLoading(true);
    setContactsError(null);
    apiGetContacts()
      .then((data) => {
        const normalized = data.map(normalizeContact);
        // Apply current online status to loaded contacts
        const withOnlineStatus = normalized.map((c) => ({
          ...c,
          online: onlineUsersRef.current.has(c.userId)
        }));
        setContacts(withOnlineStatus);
      })
      .catch((err) => setContactsError(err.message))
      .finally(() => setContactsLoading(false));
  }, []);

  useEffect(() => {
    setSelectedContactIds((prev) => prev.filter((contactId) => contacts.some((contact) => contact.id === contactId)));
  }, [contacts]);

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
  const openConversation = useCallback(async (conv) => {
    // Clear unread for this contact
    setContacts((prev) =>
      prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
    );
    setActiveConv(conv);
    setMessages([]);
    setInputText("");
    setPreviewFile(null);
    setOtherUserTyping(false);
    setMessagesLoading(true);
    setMessagesError(null);

    try {
      const data = await apiGetMessages(conv.userId ?? conv.id);
      setMessages(data);
    } catch (err) {
      setMessagesError(err.message);
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  const closeConversation = () => {
    setActiveConv(null);
    setMessages([]);
    setInputText("");
    setPreviewFile(null);
    setMessagesError(null);
  };

  // ── Messaging ────────────────────────────────────────────────────────────────
  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text && !previewFile) return;

    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const receiverId = activeConv?.userId ?? activeConv?.id;

    // Optimistic local message
    const tempId = Date.now();
    const newMsg = {
      id: tempId,
      fromUser: currentUserId,
      toUser: receiverId,
      msg: text || null,
      image: previewFile ? previewFile.url : null,
      createdAt: new Date().toISOString(),
      _localTime: time,
      _localFile: previewFile,
      _pending: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setPreviewFile(null);

    try {
      // Upload image or file if present
      let imageUrl = null;
      if (previewFile?.type === "image" && previewFile.file) {
        imageUrl = await apiUploadImage(previewFile.file);
      } else if (previewFile?.type === "file" && previewFile.file) {
        imageUrl = await apiUploadFile(previewFile.file);
      }

      // Send message via API
      const response = await apiSendMessage(receiverId, text || null, imageUrl);

      // Update local message with server data
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId
            ? { ...response.data, _localTime: time, _pending: false }
            : msg
        )
      );

      // Emit via Socket.IO for real-time delivery
      if (socketRef.current) {
        socketRef.current.emit("send_message", {
          ...response.data,
          toUser: receiverId,
        });
      }
    } catch (err) {
      // Mark message as failed
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId ? { ...msg, _failed: true, _pending: false } : msg
        )
      );
      console.error("Failed to send message:", err);
    }
  };

  const resendMessage = (msg) => {
    setMessages((prev) => [
      ...prev,
      { ...msg, id: Date.now(), _localTime: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }), resent: true },
    ]);
  };

  const emitTyping = () => {
    const receiverId = activeConv?.userId ?? activeConv?.id;
    if (socketRef.current && receiverId) {
      socketRef.current.emit("typing", { toUser: receiverId });

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current.emit("stop_typing", { toUser: receiverId });
      }, 2000);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    } else {
      emitTyping();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    emitTyping();
  };

  // ── File handling ─────────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    if (!isImage && !isPdf) {
      toastError("Only images and PDFs are allowed");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toastError("File must be under 5 MB");
      e.target.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewFile({ url, name: file.name, type: isImage ? "image" : "file", file });
    e.target.value = "";
  };

  // ── Helpers ───────────────────────────────────────────────────────────────────
  const isMyMessage = (msg) => {
    // eslint-disable-next-line eqeqeq
    return (msg.fromUser ?? msg.from) == currentUserId || msg.from === "me";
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
  const getMsgImage = (msg) => {
    const raw = msg.image ?? msg._localFile?.url ?? null;
    if (!raw) return null;
    // Local blob URLs are already absolute
    if (raw.startsWith('blob:') || raw.startsWith('data:') || raw.startsWith('http')) return raw;
    // Server-relative paths need the base URL
    const normalized = raw.startsWith('/') ? raw : `/${raw}`;
    return `${SOCKET_URL}${normalized}`;
  };
  const getMsgImageType = (msg) => {
    if (msg._localFile?.type === 'image') return 'image';
    if (msg._localFile?.type === 'file') return 'pdf';
    return getAttachmentKind(msg.image, 'file');
  };
  const getMsgFileName = (msg) => msg._localFile?.name ?? getAttachmentNameFromPath(msg.image);

  const filteredContacts = contacts.filter((c) =>
    (c.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const visibleContactIds = filteredContacts.map((contact) => contact.id);
  const allVisibleSelected = visibleContactIds.length > 0 && visibleContactIds.every((contactId) => selectedContactIds.includes(contactId));
  const someVisibleSelected = visibleContactIds.some((contactId) => selectedContactIds.includes(contactId));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected && !allVisibleSelected;
    }
  }, [allVisibleSelected, someVisibleSelected]);

  const toggleContactSelection = (contactId) => {
    setSelectedContactIds((prev) =>
      prev.includes(contactId)
        ? prev.filter((selectedId) => selectedId !== contactId)
        : [...prev, contactId]
    );
  };

  const toggleSelectVisible = (checked) => {
    setSelectedContactIds((prev) => {
      if (checked) {
        return Array.from(new Set([...prev, ...visibleContactIds]));
      }
      return prev.filter((contactId) => !visibleContactIds.includes(contactId));
    });
  };

  const promptDeleteSelectedContacts = () => {
    if (selectedContactIds.length === 0) return;
    setDeleteTargetIds(selectedContactIds);
    setDeleteDialogOpen(true);
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedContactIds([]);
        setDeleteDialogOpen(false);
        setDeleteTargetIds([]);
      }
      return next;
    });
  };

  const confirmDeleteSelectedContacts = async () => {
    if (deleteTargetIds.length === 0) return;

    setDeleteBusy(true);
    try {
      const response = await apiDeleteContacts(deleteTargetIds);
      const deletedIds = response?.data?.deletedContactIds || deleteTargetIds;
      setContacts((prev) => prev.filter((contact) => !deletedIds.includes(contact.id)));
      setSelectedContactIds((prev) => prev.filter((contactId) => !deletedIds.includes(contactId)));
      setDeleteDialogOpen(false);
      setDeleteTargetIds([]);
    } catch (err) {
      toastError(err.message || "Failed to delete contacts");
    } finally {
      setDeleteBusy(false);
    }
  };

  const unreadCount = contacts.filter((c) => c.unread > 0).length;

  // ══════════════════════════════════════════════════════════════════════════════
  // ACTIVE CHAT VIEW
  // ══════════════════════════════════════════════════════════════════════════════
  if (activeConv) {
    return (
      <div className="ch-screen">
        <div className="ch-container ch-container--conversation">

          {/* Chat header */}
          <div className="ch-chat-header">
            <button className="ch-back-btn" onClick={closeConversation} title="Back">
              <ArrowLeft size={20} />
            </button>

            <Avatar
              conv={activeConv}
              size={40}
              onClick={() => goToProfile(activeConv.userId ?? activeConv.id)}
              showOnline={true}
            />

            <div
              className="ch-chat-info ch-chat-info--clickable"
              onClick={() => goToProfile(activeConv.userId ?? activeConv.id)}
            >
              <div className="ch-chat-name">{activeConv.name}</div>
              <div className="ch-chat-status">
                {otherUserTyping ? (
                  <span className="ch-typing-indicator">typing...</span>
                ) : activeConv.online ? (
                  "● Online"
                ) : (
                  "Offline"
                )}
              </div>
            </div>

            <ThemeToggle />
          </div>

          {/* Messages area */}
          <div className="ch-messages">
            <div className="ch-date-sep">TODAY</div>

            {/* Loading state */}
            {messagesLoading && (
              <div className="ch-loading-state">
                <Loader2 size={20} className="ch-spin-icon" />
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
                const attachmentName = getMsgFileName(msg);

                return (
                  <div key={msg.id ?? msg._id ?? Math.random()} className={`ch-msg ch-msg--${mine ? "me" : "them"}`}>
                    {imgUrl ? (
                      <div className={`ch-bubble ch-bubble--file ${mine ? "ch-bubble--me-file" : "ch-bubble--them-file"}`}>
                        <AttachmentBubble kind={imgType} name={attachmentName} url={imgUrl} />
                        {text && <p className="ch-file-caption">{text}</p>}
                      </div>
                    ) : (
                      <div className="ch-bubble">{text}</div>
                    )}

                    <div className="ch-msg-meta">
                      <span className="ch-msg-time">{formatTime(msg)}</span>
                      {mine && (
                        <button className="ch-resend-btn" title="Resend" onClick={() => resendMessage(msg)}>
                          <RefreshCw size={14} />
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
              <div className={`ch-preview-card ch-preview-card--${previewFile.type}`}>
                {previewFile.type === "image" ? (
                  <img src={previewFile.url} alt="preview" className="ch-preview-img" />
                ) : (
                  <div className="ch-preview-icon-wrap">
                    <AttachmentIcon kind="pdf" />
                  </div>
                )}
                <div className="ch-preview-copy">
                  <AttachmentBadge kind={previewFile.type === "image" ? "image" : "pdf"} />
                  <span className="ch-preview-name">{previewFile.name}</span>
                </div>
              </div>
              <button className="ch-preview-cancel" onClick={() => setPreviewFile(null)}>✕</button>
            </div>
          )}

          {/* Input bar */}
          <div className="ch-input-bar">
            <input type="file" ref={fileInputRef} className="ch-hidden-input"
              accept="image/*,.pdf"
              onChange={handleFileChange} />
            <input type="file" ref={imgInputRef} className="ch-hidden-input"
              accept="image/*"
              onChange={handleFileChange} />

            <button className="ch-attach-btn" onClick={() => fileInputRef.current?.click()} title="Attach file">
              <Paperclip size={18} />
            </button>
            <button className="ch-img-btn" onClick={() => imgInputRef.current?.click()} title="Send image">
              <ImageIconLucide size={18} />
            </button>

            <div className="ch-input-wrap">
              <textarea
                className="ch-input"
                placeholder="Type a message..."
                rows={1}
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
              />
            </div>

            <button
              className="ch-send-btn"
              onClick={sendMessage}
              disabled={!inputText.trim() && !previewFile}
            >
              <Send size={18} className="ch-send-icon" />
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
              <ArrowLeft size={20} />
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
          <ThemeToggle />
        </div>

        {/* Body */}
        <div className="ch-body">

          {/* Search */}
          <div className="ch-search-wrap">
            <span className="ch-search-icon"><Search size={16} /></span>
            <input
              className="ch-search"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ch-list-header">
            <div className="ch-section-label ch-section-label--compact">Recent</div>
            <button
              type="button"
              className={`ch-selection-toggle-btn ${isSelectionMode ? "ch-selection-toggle-btn--active" : ""}`}
              onClick={toggleSelectionMode}
            >
              {isSelectionMode ? "Done" : "Select"}
            </button>
          </div>

          {isSelectionMode && !contactsLoading && !contactsError && contacts.length > 0 && (
            <div className="ch-list-actions">
              <label className="ch-select-all">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={(e) => toggleSelectVisible(e.target.checked)}
                />
                <span>Select visible</span>
              </label>
              <button
                type="button"
                className="ch-delete-selected-btn"
                onClick={promptDeleteSelectedContacts}
                disabled={selectedContactIds.length === 0}
              >
                Delete selected
              </button>
            </div>
          )}

          {/* Loading contacts */}
          {contactsLoading && (
            <div className="ch-loading-state">
              <Loader2 size={20} className="ch-spin-icon" />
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
                    .then((data) => setContacts(data.map(normalizeContact)))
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
                  <div className="ch-empty-icon"><Search size={24} /></div>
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
                  <div className={`ch-conv-item ${selectedContactIds.includes(conv.id) ? "ch-conv-item--selected" : ""}`} onClick={() => openConversation(conv)}>
                    {/* Avatar → public profile */}
                    <Avatar
                      conv={conv}
                      size={50}
                      showOnline={true}
                      onClick={() => goToProfile(conv.userId ?? conv.id)}
                    />

                    {/* Text area → open conversation */}
                    <div className="ch-conv-info">
                      <div className="ch-conv-row">
                        <span className="ch-conv-name">{conv.name}</span>
                        <span className="ch-conv-time">{conv.time ?? conv.lastMessageAt ?? ""}</span>
                      </div>
                      <div className="ch-conv-meta">
                        {conv.type && <span className="ch-conv-type">{conv.type === "BUSINESS" ? "Business" : "Individual"}</span>}
                        {conv.location && <span className="ch-conv-location"><MapPin size={10} className="ch-conv-location-icon" />{conv.location}</span>}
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
                    {isSelectionMode && (
                      <div className="ch-conv-select" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="ch-conv-checkbox"
                          checked={selectedContactIds.includes(conv.id)}
                          onChange={() => toggleContactSelection(conv.id)}
                          aria-label={`Select ${conv.name}`}
                        />
                      </div>
                    )}
                  </div>
                  {idx < filteredContacts.length - 1 && <div className="ch-divider" />}
                </React.Fragment>
              ))}
            </div>
          )}

        </div>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Contacts"
        message={`Delete ${deleteTargetIds.length} selected contact${deleteTargetIds.length > 1 ? "s" : ""} and all messages with them?`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={deleteBusy}
        onCancel={() => {
          if (deleteBusy) return;
          setDeleteDialogOpen(false);
          setDeleteTargetIds([]);
        }}
        onConfirm={confirmDeleteSelectedContacts}
      />
    </div>
  );
}