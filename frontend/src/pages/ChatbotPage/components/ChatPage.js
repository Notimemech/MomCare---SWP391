import React from "react";
import { LuArrowUp, LuBot } from "react-icons/lu";

export const ChatPage = () => {
  return (
    <div className="chatpage">
      <div className="chatbot-main">
        <div className="message model-message">
          <LuBot
            className="bg-primary p-1 border border-0 rounded-circle text-black"
            style={{ width: "30px", height: "30px" }}
          />
          <p>
            asdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbvasdfhdashkfasjdjbvjcxzyoeuwhifuasbdljkasbbv
          </p>
        </div>
        <div className="message user-message">
          <p className="bg-primary text-white">Hello there</p>
        </div>
      </div>
      <div className="chatbot-form">
        <div>
          <form action="#">
            <input type="textarea" required/>
            <button>
              <LuArrowUp />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
