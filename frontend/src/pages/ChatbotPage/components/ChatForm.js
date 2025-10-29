import React, { useRef } from "react";
import { LuArrowUp } from "react-icons/lu";

export const ChatForm = ({ chatHistory, setChatHistory, generateResponse }) => {
  const inputRef = useRef();

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = inputRef.current.value.trim();
    if (!userMessage) return;
    inputRef.current.value = "";

    setChatHistory((history) => [
      ...history,
      { role: "user", text: userMessage },
    ]);

    setTimeout(() => {
      setChatHistory((history) => [
        ...history,
        { role: "model", text: "Hãy chờ tôi 1 chút..." },
      ]);
      generateResponse([...chatHistory, { role: "user", text: userMessage }]);
    }, 600);
  };

  return (
    <div>
      <form action="#" className="chat-form"  onSubmit={handleFormSubmit}>
        <input type="text" ref={inputRef} placeholder="Message..." required />
        <button>
          <LuArrowUp />
        </button>
      </form>
    </div>
  );
};
