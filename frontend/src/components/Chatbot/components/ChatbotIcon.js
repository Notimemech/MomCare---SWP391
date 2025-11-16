import React from "react";
import { LuBot } from "react-icons/lu";

const ChatbotIcon = () => {
  return (
    <LuBot
      style={{
        height: "35px",
        width: "35px",
        padding: "6px",
        borderRadius: "50%",
        color: "white",
        backgroundColor: "#6e59c6",
        flexShrink: "0",
      }}
    />
  );
};

export default ChatbotIcon;
