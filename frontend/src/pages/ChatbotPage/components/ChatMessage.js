import React from "react";
import { LuBot } from "react-icons/lu";

export const ChatMessage = ({chat}) => {
  return (
    <div>
      <div
        className={`message ${
          chat.role === "model" ? "model" : "user"
        }-message`}
      >
        {chat.role === "model" && (
          <LuBot
            className="bg-primary p-1 border border-0 rounded-circle text-black"
            style={{ width: "30px", height: "30px" }}
          />
        )}
        <p>{chat.text}</p>
      </div>
    </div>
  );
};
