import React from "react";
import {
  LuPen,
  LuUser,
  LuFolder,
  LuMessagesSquare,
  LuHeart,
  LuShield,
  LuCalendar,
  LuLayoutDashboard,
} from "react-icons/lu";
import { useAuth } from "../../hooks/useAuth";

const SideBar = ({ onSelectedType, selectedType }) => {
  const { infoUser } = useAuth();
  const isAdmin = infoUser?.RoleName === "Admin";

  const handleClick = (type) => {
    console.log("Sidebar clicked:", type);
    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    // Gọi hàm callback từ props
    onSelectedType(type);
  };

  return (
    <div className="d-flex justify-content-center align-items-start h-100 bg-light position-relative">
      {isAdmin ? (
        <div className="bg-white p-4 rounded shadow sidebar">
          {/* Mục: Thống kê */}
          <button
            onClick={() => handleClick("Analytics")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg ${selectedType === "Analytics" ? "active bg-primary-50" : ""
              }`}
          >
            <LuLayoutDashboard className="me-2" />
            Thống kê
          </button>

          {/* Mục: Người dùng */}
          <button
            onClick={() => handleClick("User Management")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "User Management" ? "active bg-primary-50" : ""
              }`}
          >
            <LuUser className="me-2" />
            Người dùng
          </button>

          {/* Mục: Bài viết */}
          <button
            onClick={() => handleClick("Blog")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Blog" ? "active bg-primary-50" : ""
              }`}
          >
            <LuPen className="me-2" />
            Bài viết
          </button>

          {/* Mục: Bình luận */}
          <button
            onClick={() => handleClick("Comment")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Comment" ? "active bg-primary-50" : ""
              }`}
          >
            <LuMessagesSquare className="me-2" />
            Bình luận
          </button>

          {/* Mục: Danh mục */}
          <button
            onClick={() => handleClick("Category")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Category" ? "active bg-primary-50" : ""
              }`}
          >
            <LuFolder className="me-2" />
            Danh mục
          </button>

          {/* Mục: Vaccine */}
          <button
            onClick={() => handleClick("Vaccine")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Vaccine" ? "active bg-primary-50" : ""
              }`}
          >
            <LuShield className="me-2" />
            Vaccine
          </button>

          {/* Mục: Lịch tiêm chủng */}
          <button
            onClick={() => handleClick("VaccineSchedule")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "VaccineSchedule" ? "active bg-primary-50" : ""
              }`}
          >
            <LuCalendar className="me-2" />
            Lịch tiêm chủng
          </button>

          {/* Mục: Yêu thích */}
          <button
            onClick={() => handleClick("Favorite")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Favorite" ? "active bg-primary-50" : ""
              }`}
          >
            <LuHeart className="me-2" />
            Yêu thích
          </button>
        </div>
      ) : (
        <div className="bg-white p-4 rounded shadow sidebar">

          {/* Mục: Danh mục */}
          <button
            onClick={() => handleClick("Category")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Category" ? "active bg-primary-50" : ""
              }`}
          >
            <LuFolder className="me-2" />
            Danh mục
          </button>

          {/* Mục: Bài viết */}
          <button
            onClick={() => handleClick("Blog")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Blog" ? "active bg-primary-50" : ""
              }`}
          >
            <LuPen className="me-2" />
            Bài viết
          </button>

          {/* Mục: Bình luận */}
          <button
            onClick={() => handleClick("Comment")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Comment" ? "active bg-primary-50" : ""
              }`}
          >
            <LuMessagesSquare className="me-2" />
            Bình luận
          </button>

          {/* Mục: Yêu thích */}
          <button
            onClick={() => handleClick("Favorite")}
            className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${selectedType === "Favorite" ? "active bg-primary-50" : ""
              }`}
          >
            <LuHeart className="me-2" />
            Yêu thích
          </button>
        </div>
      )}
    </div>
  );
};

export default SideBar;
