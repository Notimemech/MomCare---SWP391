import React, { useRef } from "react";
import { LuArrowUp } from "react-icons/lu";

const ChatForm = ({ onSendMessage, disabled }) => {
  const inputRef = useRef();

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = inputRef.current.value.trim();
    if (!userMessage) return;

    inputRef.current.value = "";
    onSendMessage(userMessage); // ✅ Gọi callback từ parent
  };

  return (
    <div>
      <form action="#" className="chat-form" onSubmit={handleFormSubmit}>
        <input
          type="text"
          ref={inputRef}
          className="message-input"
          placeholder={disabled ? "Hết lượt hỏi miễn phí..." : "Nhập tin nhắn..."}
          required
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>
          <LuArrowUp />
        </button>
      </form>
    </div>
  );
};

export default ChatForm;
