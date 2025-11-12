import React, { useRef, useState, useEffect } from "react";
import { LuArrowUp } from "react-icons/lu";

export const ChatForm = ({ 
  chatHistory, 
  setChatHistory, 
  generateResponse,
  editingMessage, // ✅ Message đang edit
  setEditingMessage // ✅ Setter để clear editing state
}) => {
  const inputRef = useRef();
  const [isValid, setIsValid] = useState(false);

  // ✅ Auto-fill khi có message edit
  useEffect(() => {
    if (editingMessage && inputRef.current) {
      inputRef.current.value = editingMessage.text;
      inputRef.current.focus();
      handleChange(); // Trigger validation
    }
  }, [editingMessage]);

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

    // ✅ Nếu đang edit, chỉ cập nhật message cuối
    if (editingMessage) {
      setChatHistory((history) => {
        const newHistory = [...history];
        const lastUserIndex = newHistory.map((m, i) => m.role === "user" ? i : -1)
          .filter(i => i !== -1)
          .pop();
        
        if (lastUserIndex !== undefined) {
          newHistory[lastUserIndex] = userMessageObj;
        }
        return newHistory;
      });
      setEditingMessage(null); // ✅ Clear editing state
      generateResponse([...chatHistory.slice(0, -1), userMessageObj]);
    } else {
      // ✅ Thêm tin nhắn mới
      setChatHistory((history) => [...history, userMessageObj]);
      generateResponse([...chatHistory, userMessageObj]);
    }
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
          placeholder={editingMessage ? "Chỉnh sửa tin nhắn..." : "Message..."}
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
