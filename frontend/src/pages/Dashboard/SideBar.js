import React from "react";

import {
  LuSettings,
  LuPen,
  LuUser,
  LuFolder,
  LuMessagesSquare,
  LuHeart,
  LuShield,
  LuCalendar,
} from "react-icons/lu";

const SideBar = ({ onSelectedType, selectedType }) => {
  const handleClick = (type) => {
    console.log("Sidebar clicked:", type);
    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    // Call the original handler
    onSelectedType(type);
  };

  return (
    <div className="d-flex justify-content-center align-items-start h-100 bg-light position-relative">
      <div className="bg-white p-4 rounded shadow sidebar">
        <button
          onClick={() => {
            handleClick("User Management");
          }}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg ${selectedType === "User Management" ? "active bg-primary-50" : ""
            }`}
        >
          <LuUser className="me-2" />
          Người dùng
        </button>
        <button
          onClick={() => handleClick("Blog")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Blog" ? "active bg-primary-50" : ""
            }`}
        >
          <LuPen className="me-2" />
          Bài viết
        </button>
        <button
          onClick={() => handleClick("Comment")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Comment" ? "active bg-primary-50" : ""
            }`}
        >
          <LuMessagesSquare className="me-2" />
          Bình luận
        </button>
        <button
          onClick={() => handleClick("Category")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Category" ? "active bg-primary-50" : ""
            }`}
        >
          <LuFolder className="me-2" />
          Danh mục
        </button>
        <button
          onClick={() => handleClick("Vaccine")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Vaccine" ? "active bg-primary-50" : ""
            }`}
        >
          <LuShield className="me-2" />
          Vaccine
        </button>
        <button
          onClick={() => handleClick("VaccineSchedule")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "VaccineSchedule" ? "active bg-primary-50" : ""
            }`}
        >
          <LuCalendar className="me-2" />
          Lịch tiêm chủng
        </button>
        <button
          onClick={() => handleClick("Favorite")}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Favorite" ? "active bg-primary-50" : ""
            }`}
        >
          <LuHeart className="me-2" />
          Phân tích
        </button>
        <button
          onClick={() => {
            handleClick("Setting");
          }}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Setting" ? "active bg-primary-50" : ""
            }`}
        >
          <LuSettings className="me-2" />
          Cài đặt
        </button>
      </div>
    </div>
  );
};

export default SideBar;
