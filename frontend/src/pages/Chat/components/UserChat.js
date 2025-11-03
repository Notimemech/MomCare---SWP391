import EmojiPicker from 'emoji-picker-react';
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { Helmet } from "react-helmet";

export const UserChat = () => {
  const { infoUser } = useAuth();
  const [input, setInput] = useState("");
  const [chat, setChat] = useState([]);
  const [mom, setMom] = useState({});
  const [conversationId, setConversationId] = useState([]);
  const chatEndRef = useRef(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  // Video call
  const [showVideoCall, setShowVideoCall] = useState(false);
  const jitsiRef = useRef(null);

  const socket = useRef(null);

  const userId = infoUser?.UserID;

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  let momId = useParams().id;

  // Xử lý upload ảnh
  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }

  if (!isExpertOrAdmin) {
    momId = userId;
  }

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (chat) {
      scrollToBottom();
    }
  }, [chat]);

  // Chat của Expert
  useEffect(() => {
    if (isExpertOrAdmin && momId) {
      fetch(`${process.env.REACT_APP_API_URL}/chat/conversation/${momId}`)
        .then((res) => res.json())
        .then((result) => {
          setMom(result.data);
          setConversationId(result.data?.ConversationID[0]);
        });
    }

  }, [momId, isExpertOrAdmin]);

  // Chat của Mom
  useEffect(() => {
    const fetchConversation = async () => {
      if (!momId) return;

      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/conversation/${momId}`);
        const result = await res.json();
        setConversationId(result.data?.ConversationID[0]);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchConversation();
  }, [momId]);

  // Kết nối socket
  useEffect(() => {
    socket.current = io("http://localhost:5000");

    return () => {
      socket.current.disconnect();
    };
  }, []);

  // Lấy tin nhắn realtime
  useEffect(() => {
    if (!socket.current || !conversationId) return;

    socket.current.emit("joinRoom", conversationId);

    socket.current.on("newMessage", (msg) => {
      setChat((prev) => [...prev, msg]);
    });

    socket.current.on("messageDeleted", ({ messageId }) => {
      setChat((prev) => prev.filter((msg) => msg.MessageID !== messageId));
    });

    return () => {
      socket.current.off("newMessage");
      socket.current.off("messageDeleted");
    };
  }, [conversationId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!input.trim() && !file) return;

    let imageUrl = null;

    if (file) {
      const uploadData = new FormData();
      uploadData.append("file", file);

      const res = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      imageUrl = data.location;
    }

    let newMessage = {
      Username: infoUser?.Username,
      SenderID: userId,
      Content: input || null,
      CreatedAt: new Date().toISOString(),
      Image: imageUrl,
      ConversationID: conversationId
    };

    const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/private/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMessage),
    });

    const result = await res.json();

    newMessage = {
      ...newMessage,
      MessageID: result.data.MessageID
    }

    // Gửi socket trước để hiển thị real-time
    socket.current.emit("sendMessage", newMessage, conversationId);

    setChat((prev) => [
      ...prev,
      newMessage
    ]);

    setInput("");
    setFile(null);
    setPreview(null);
    setShowEmoji(false);
  };

  useEffect(() => {
    if (!userId) return; // tránh gọi khi user chưa load

    const fetchMessages = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/chat/messages/private/${momId}`
        );
        const result = await res.json();
        if (result.code === "success") {
          setChat(result.data);
        }
      } catch (error) {
      }
    };

    fetchMessages();
  }, [userId, momId, conversationId]);

  // Video call
  useEffect(() => {
    if (showVideoCall && jitsiRef.current) {
      const domain = "meet.jit.si";
      const options = {
        roomName: `Room_${conversationId}`,
        parentNode: jitsiRef.current,
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          prejoinPageEnabled: false, // bỏ trang chờ
          disableModeratorIndicator: true,
          enableWelcomePage: false,
          enableClosePage: false,
          requireDisplayName: false,
          disableDeepLinking: true,
          securityUiEnabled: false, // tắt cảnh báo vàng
          prejoinConfig: {
            enabled: false, // bỏ trang "Join meeting"
          },
        },
        interfaceConfigOverwrite: {
          SHOW_PROMOTIONAL_CLOSE_PAGE: false,
          TOOLBAR_BUTTONS: ['microphone', 'camera', 'desktop', 'fullscreen', 'hangup'],
        },
        userInfo: {
          displayName: infoUser?.Username || "Guest",
        },
      };

      const api = new window.JitsiMeetExternalAPI(domain, options);

      // api.addEventListener("videoConferenceLeft", () => {
      //   setShowVideoCall(false);
      //   api.dispose();
      // });

      // Dọn dẹp khi component unmount
      return () => {
        api.dispose();
      };
    }
  }, [showVideoCall, conversationId, infoUser?.Username]);

  const handleDelete = async (messageId) => {
    const confirmDelete = window.confirm("Bạn có chắc muốn xóa tin nhắn này?");

    if (!confirmDelete) return;

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/messages/${messageId}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (result.code === "success") {
        // Cập nhật lại giao diện: xóa tin nhắn tại client
        setChat((prev) => prev.filter((msg) => msg.MessageID !== messageId));

        // Gửi sự kiện xóa đến socket để client khác cũng xóa
        socket.current.emit("deleteMessage", { messageId, conversationId, userId });

      } else {
        alert("Xóa thất bại!");
      }
    } catch (error) {
      console.error("Lỗi khi xóa tin nhắn:", error);
    }
  }

  return (
    <>
      <Helmet>
        <script src="https://meet.jit.si/external_api.js"></script>
      </Helmet>

      <div className="user-chat w-100 overflow-hidden" style={{ height: "100dvh" }}>
        <div className="d-lg-flex">
          <div className="w-100 overflow-hidden position-relative">

            <div className="p-3 p-lg-4 border-bottom user-chat-topbar">
              <div className="row align-items-center">
                <div className="col-sm-4 col-8">

                  {isExpertOrAdmin ? (
                    <div className="d-flex align-items-center">
                      <div className="me-3 ms-0">
                        <img src={mom.Avatar} className="rounded-circle avatar-xs" alt="" />
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <h5 className="font-size-16 mb-0 text-truncate">{mom.Username}</h5>
                      </div>
                    </div>
                  ) : (
                    <div className="d-flex align-items-center">
                      <div className="me-3 ms-0">
                        <img src="images/team/member1.jpg" className="rounded-circle avatar-xs" alt="" />
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <h5 className="font-size-16 mb-0 text-truncate">Expert</h5>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Nội dung chat */}
            <div className="chat-conversation p-3 p-lg-4" data-simplebar >
              <ul className="list-unstyled mb-0" >
                {chat.map((msg) => {
                  const isCurrentUser = msg.SenderID === userId;

                  return (
                    <li key={msg.MessageID} className={isCurrentUser ? "right" : ""}>
                      <div className="conversation-list">
                        <div className="chat-avatar">
                          <img
                            src={
                              isCurrentUser
                                ? `${infoUser?.Avatar}`
                                : (mom.Avatar ? `${mom?.Avatar}` : "images/team/member1.jpg")
                            }
                            alt=""
                            style={{ objectFit: "cover" }}
                          />
                        </div>

                        <div className="user-chat-content">
                          <div className="ctext-wrap">
                            <div className="ctext-wrap-content">
                              {msg.Content && (
                                <p className="mb-0">{msg.Content}</p>
                              )}

                              {msg.Image && (
                                <div className="mb-0">
                                  <ul className="list-inline message-img mb-0">
                                    <li className="list-inline-item message-img-list me-2 ms-0">
                                      <div>
                                        <a className="popup-img d-inline-block m-1"
                                          href={msg.Image} title="Project 1">
                                          <img
                                            src={msg.Image}
                                            alt=""
                                            onLoad={scrollToBottom}
                                            className="rounded border"
                                            style={{ maxWidth: "260px", backgroundColor: "#fff" }} />
                                        </a>
                                      </div>
                                      <div className="message-img-link">
                                        <ul className="list-inline mb-0">
                                          <li className="list-inline-item">
                                            <a download="img-1.jpg"
                                              href={msg.Image}
                                              className="fw-medium">
                                              <i className="ri-download-2-line"></i>
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </li>
                                  </ul>
                                </div>
                              )}
                              <p className="chat-time mb-0">
                                <i className="ri-time-line align-middle" style={{ marginRight: "5px" }}></i>
                                <span className="align-middle">
                                  {new Date(msg.CreatedAt).toLocaleTimeString("vi-VN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </p>
                              {isCurrentUser && (
                                <div className="dropdown align-self-start" style={{ position: "absolute", top: "5px", left: "-20px" }}>
                                  <a
                                    className="btn btn-link text-dark p-0 border-0"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                  >
                                    <i className="ri-more-2-fill"></i>
                                  </a>

                                  <ul className="dropdown-menu">
                                    <li>
                                      <button
                                        className="dropdown-item text-danger"
                                        onClick={() => handleDelete(msg.MessageID)}
                                      >
                                        Delete <i className="ri-delete-bin-line float-end text-muted"></i>
                                      </button>
                                    </li>
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul >
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="chat-input-section p-3 p-lg-4 border-top mb-0">

              <div className="row g-0">

                <div className="col">
                  <input type="text" className="form-control form-control-lg bg-light border-light"
                    value={input}
                    placeholder="Enter Message..."
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSubmit(e);
                      }
                    }} />
                </div>
                <div className="col-auto">
                  <div className="chat-input-links ms-md-2 me-md-0">
                    <ul className="list-inline mb-0">

                      <li className="list-inline-item" style={{ position: "relative" }} data-bs-toggle="tooltip" data-bs-placement="top" title="Emoji" onClick={() => setShowEmoji(!showEmoji)}>
                        <button type="button" className="btn btn-link text-decoration-none font-size-16 btn-lg waves-effect">
                          <i className="ri-emotion-happy-line"></i>
                        </button>
                      </li>

                      <li className="list-inline-item" data-bs-toggle="tooltip" data-bs-placement="top" title="Attached File">
                        <label
                          htmlFor="fileInput"
                          className="btn btn-link text-decoration-none font-size-16 btn-lg waves-effect"
                          style={{ cursor: "pointer" }}
                        >
                          <i className="ri-attachment-line"></i>
                        </label>

                        {/* Input ảnh */}
                        <input
                          id="fileInput"
                          type="file"
                          accept="image/*"
                          onChange={handleUploadImage}
                          className="block w-full text-sm text-gray-700 border rounded-md p-2"
                          style={{ display: "none" }}
                        />

                        {/* Preview */}
                        {preview && (
                          <div
                            style={{
                              position: "fixed",
                              bottom: "120px",
                              left: "120px",
                              zIndex: 999,
                              background: "#fff",
                              borderRadius: "10px",
                              boxShadow: "0 0 10px rgba(0,0,0,0.2)",
                              padding: "10px",
                            }}
                          >
                            <img
                              src={preview}
                              alt="preview"
                              style={{
                                width: "200px",
                                borderRadius: "10px",
                                objectFit: "cover",
                              }}
                            />
                            <div className="text-center mt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setPreview(null);
                                  setFile(null);
                                }}
                                className="btn btn-danger btn-sm"
                              >
                                Huỷ
                              </button>
                            </div>
                          </div>
                        )}
                      </li>

                      <li
                        className="list-inline-item"
                        data-bs-toggle="tooltip"
                        data-bs-placement="top"
                        title="Video Call"
                      >
                        <button
                          type="button"
                          onClick={() => setShowVideoCall((prev) => !prev)}
                          className="btn btn-link text-decoration-none font-size-16 btn-lg waves-effect"
                        >
                          <i className="ri-video-chat-line"></i>
                        </button>
                      </li>

                      <li className="list-inline-item">
                        <button type="submit" onClick={handleSubmit} className="btn btn-primary font-size-16 btn-lg chat-send waves-effect waves-light">
                          <i className="ri-send-plane-2-fill"></i>
                        </button>
                      </li>

                    </ul>
                    
                    {showEmoji && (
                      <div style={{ position: "fixed", bottom: "10%", right: "5%" }}>
                        <EmojiPicker
                          onEmojiClick={(emojiData) => setInput((prev) => prev + emojiData.emoji)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div >
      </div >

      {/* Video call section */}
      {/* Video call overlay */}
      {showVideoCall && (
        <div
          className="video-call-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.7)", // làm mờ nền
            backdropFilter: "blur(8px)", // hiệu ứng mờ
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "90vw",
              height: "90vh",
              backgroundColor: "#000",
              borderRadius: "10px",
              overflow: "hidden",
              boxShadow: "0 0 30px rgba(0,0,0,0.5)",
            }}
          >
            {/* Khung video Jitsi */}
            <div ref={jitsiRef} style={{ width: "100%", height: "100%" }}></div>

            {/* Nút đóng popup */}
            <button
              onClick={() => setShowVideoCall(false)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                backgroundColor: "rgba(255,255,255,0.2)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                fontSize: "20px",
                cursor: "pointer",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "rgba(255,0,0,0.5)")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "rgba(255,255,255,0.2)")}
            >
              ✕
            </button>
          </div>
        </div>
      )}

    </>
  )
}