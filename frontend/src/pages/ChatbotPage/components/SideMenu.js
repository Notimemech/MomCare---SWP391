import { NavLink } from "react-router-dom";
import { LuPanelRight, LuPanelLeft, LuSquarePen } from "react-icons/lu";

export const SideMenu = ({ isCollapsed, setIsCollapsed }) => {
  const handleToggle = () => setIsCollapsed(!isCollapsed);

  return (
    <div
      className="d-flex flex-column vh-100 p-2 text-light transition-all"
      style={{
        width: "100%", // ✅ để parent ChatbotPage điều khiển width
      }}
    >
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3 px-2">
        {!isCollapsed && (
          <NavLink
            to="/"
            className="text-decoration-none text-black fw-4"
            style={{ zIndex: 100 }}
          >
            <span className="logo-sm">
              <img
                src="http://localhost:3000/images/favicon.png"
                alt="logo"
                height="30"
              />
            </span>
          </NavLink>
        )}

        <div className="d-flex align-items-center justify-content-center">
          <button
            className="collapsed-btn border-0"
            title="Thu gọn / Mở rộng"
            onClick={handleToggle}
          >
            <LuPanelRight style={{ fontSize: "1.2rem" }} />
          </button>
        </div>
      </div>

      {/* New chat */}
      <div className="px-2 mb-3">
        <button
          className={`newchat-btn w-100 h-auto text-start fw-semibold`}
          title="Tạo cuộc trò chuyện mới"
        >
          <LuSquarePen /> {!isCollapsed && "New Chat"}
        </button>
      </div>

      <hr className="text-primary my-1" />

      {/* Danh sách */}
      <div className="flex-grow-1 overflow-auto">
        <div className="list-group list-group-flush">
          {[
            "Tích hợp SQL MomCare",
            "Tạo chức năng tìm kiếm",
            "Kết nối laptop làm màn hình phụ",
            "Vẽ ERD hệ thống",
            "Bài thuyết trình JMeter",
          ].map((item, idx) => (
            <button
              key={idx}
              type="button"
              className="list-group-item list-group-item-action bg-transparent border-0 rounded-2 mb-1"
            >
              {isCollapsed ? (
                <i className="bi bi-chat-dots"></i>
              ) : (
                item
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      {!isCollapsed && (
        <div className="mt-auto border-top border-primary pt-3 px-2">
          <h5 className="text-black">MomCare</h5>
        </div>
      )}
    </div>
  );
};
