import EmojiPicker from 'emoji-picker-react';
import { Helmet } from "react-helmet"
import { useParams } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { useEffect, useRef, useState } from "react";

export const GroupChat = () => {
  const { infoUser } = useAuth();
  const [chat, setChat] = useState([]);
  const [group, setGroup] = useState([]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);
  const [showEmoji, setShowEmoji] = useState(false);

  const userId = infoUser?.UserID;
  const groupId = useParams().id;

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  // Lấy thông tin của group chat
  useEffect(() => {
    const fetchConversation = async () => {
      if (!groupId || !userId) return;

      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/members`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: groupId, userId: userId }),
        });
        const result = await res.json();

        setGroup(result?.data);

      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchConversation();
  }, [groupId, userId]);

  // Lấy tất cả tin nhắn trong đoạn chat
  useEffect(() => {
    const fetchConversation = async () => {
      if (!groupId) return;

      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/messages/${groupId}`);
        const result = await res.json();
        setChat(result?.data);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchConversation();
  }, [groupId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    let newMessage = {
      MessageID: Date.now(),
      UserID: userId,
      Content: input,
      CreatedAt: new Date().toISOString(),
      Avatar: infoUser?.Avatar
    };

    newMessage = {
      ...newMessage,
      ConversationID: group.ConversationID[0]
    }

    setChat((prev) => [
      ...prev,
      newMessage
    ]);

    setShowEmoji(false);

    setInput("");

    await fetch(`${process.env.REACT_APP_API_URL}/chat/group/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMessage),
    });
  };

  return (
    <>
      <Helmet>
        <link href="/assets/css/bootstrap.min.css" id="bootstrap-style" rel="stylesheet" />
      </Helmet>

      <div className="user-chat w-100 overflow-hidden" style={{ height: "100dvh" }}>
        <div className="d-lg-flex">
          <div className="w-100 overflow-hidden position-relative">
            <div className="p-3 p-lg-4 border-bottom user-chat-topbar">
              <div className="row align-items-center">
                <div className="col-sm-4 col-8">
                  <div className="d-flex align-items-center">

                    <div className="me-3 ms-0">
                      <img src={group?.Image} className="rounded-circle avatar-xs" alt="" />
                    </div>
                    <div className="flex-grow-1 overflow-hidden">
                      <h5 className="font-size-16 mb-0 text-truncate">{group?.Name}</h5>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Nội dung chat */}
            <div className="chat-conversation p-3 p-lg-4" data-simplebar >
              <ul className="list-unstyled mb-0" >
                {chat.map((msg) => {
                  const isCurrentUser = msg.UserID === userId;

                  return (
                    <li key={msg.MessageID} className={isCurrentUser ? "right" : ""}>
                      <div className="conversation-list">
                        <div className="chat-avatar">
                          <img
                            src={msg.Avatar}
                            alt=""
                            style={{ objectFit: "cover" }}
                          />
                        </div>

                        <div className="user-chat-content">
                          <div className="ctext-wrap">
                            <div className="ctext-wrap-content">
                              <p className="mb-0">{msg.Content}</p>
                              <p className="chat-time mb-0">
                                <i className="ri-time-line align-middle" style={{ marginRight: "5px" }}></i>
                                <span className="align-middle">
                                  {new Date(msg.CreatedAt).toLocaleTimeString("vi-VN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </p>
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

                      {showEmoji && (
                        <div style={{ position: "absolute", bottom: "10%", right: "5%" }}>
                          <EmojiPicker
                            onEmojiClick={(emojiData) => setInput((prev) => prev + emojiData.emoji)}
                          />
                        </div>
                      )}

                      <li className="list-inline-item" data-bs-toggle="tooltip" data-bs-placement="top" title="Attached File">
                        <button type="button" className="btn btn-link text-decoration-none font-size-16 btn-lg waves-effect">
                          <i className="ri-attachment-line"></i>
                        </button>
                      </li>

                      <li className="list-inline-item">
                        <button type="submit" onClick={handleSubmit} className="btn btn-primary font-size-16 btn-lg chat-send waves-effect waves-light">
                          <i className="ri-send-plane-2-fill"></i>
                        </button>
                      </li>

                    </ul>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}