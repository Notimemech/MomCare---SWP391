import React from "react";
import { LuBot } from "react-icons/lu";

export const ChatMessage = ({ chat, timeString }) => {

  return (
    <div>
      <div
        className={`message ${
          chat.role === "model" ? "model" : "user"
        }-message`}
      >
        {chat.role === "model" && (
          <LuBot
            className="p-1 border border-0 rounded-circle text-black"
            style={{
              width: "30px",
              height: "30px",
              backgroundColor: "#565acf",
            }}
          />
        )}
        <p>
          {chat.text} <br />
          {timeString && <span className="timestamp">{timeString}</span>}
        </p>
      </div>
    </div>
  );
};
