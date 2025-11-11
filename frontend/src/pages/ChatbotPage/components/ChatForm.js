import React, { useRef, useState } from "react";
import { LuArrowUp } from "react-icons/lu";

export const ChatForm = ({ chatHistory, setChatHistory, generateResponse }) => {
  const inputRef = useRef();
  const [isValid, setIsValid] = useState(false);

  const handleChange = () => {
    const textarea = inputRef.current;
    if (!textarea) return;
    setIsValid(textarea.value.trim().length > 0);

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = inputRef.current.value.trim();
    if (!userMessage) return;
    inputRef.current.value = "";
    inputRef.current.style.height = "auto";
    setIsValid(false);

    const userMessageObj = {
      role: "user",
      text: userMessage,
      timestamp: new Date(),
    };

    // ✅ chỉ thêm tin nhắn người dùng
    setChatHistory((history) => [...history, userMessageObj]);

    // ✅ gọi hàm sinh phản hồi (ChatPage sẽ thêm “Đang xử lý...”)
    generateResponse([...chatHistory, userMessageObj]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isValid) handleFormSubmit(e);
    }
  };

  return (
    <div>
      <form action="#" className="chat-form" onSubmit={handleFormSubmit}>
        <textarea
          ref={inputRef}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message..."
          rows="1"
          required
        />
        <button type="submit" disabled={!isValid}>
          <LuArrowUp />
        </button>
      </form>
    </div>
  );
};
