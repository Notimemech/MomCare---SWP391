import React, { useEffect, useState } from "react";
import UserManagement from "./components/UserManagement";
import BlogManagement from "./components/BlogManagement";
import CategoryManagement from "./components/CategoryManagement";
import { LuDot, LuLaptopMinimalCheck, LuCircleX } from "react-icons/lu";
import api from "../../libs/api.js";
import toast from "react-hot-toast";
import CommentManagement from "./components/CommentManagement.js";
import FavoriteManagement from "./components/FavoriteManagement.js";
import { VaccineScheduleList } from "./components/VaccineScheduleList.js";
import VaccineManagement from "./components/VaccineManagement.js";
import AnalyticsHome from "./AnalyticsHome.js";

const DashboardCard = ({ type }) => {
  const [userBuffer, setUserBuffer] = useState([]);

  useEffect(() => {
    if (type === "User Management") {
      getUser();
    }
  }, [type]);

  const getUser = async () => {
    try {
      const data = await api.get("/users");
      setUserBuffer(data.data);
      toast.success("getUser thành công", {
        icon: (
          <LuLaptopMinimalCheck
            style={{ marginLeft: "20px", fontSize: "1.3rem" }}
          />
        ),
        style: {
          width: "300px",
          height: "60px",
          backgroundColor: "#5bb844ff",
          color: "white",
        },
      });
    } catch (error) {
      console.error("Lỗi khi getUser", error);
      toast.error("Lỗi khi getUser", {
        icon: <LuCircleX style={{ marginLeft: "20px", fontSize: "1.3rem" }} />,
        style: {
          width: "300px",
          height: "60px",
          backgroundColor: "#ff4b4b",
          color: "white",
        },
      });
    }
  };

  const renderCard = (type) => {
    switch (type) {
      case "Analytics":
        return <AnalyticsHome />;
      case "Blog":
        return <BlogManagement />;
      case "Comment":
        return <CommentManagement />;
      case "Category":
        return <CategoryManagement />;
      case "Vaccine":
        return <VaccineManagement />;
      case "Favorite":
        return <FavoriteManagement />;
      case "VaccineSchedule":
        return <VaccineScheduleList />;
      case "User Management":
        return (
          <UserManagement userList={userBuffer} handleUpdateList={getUser} />
        );
      case "Log Out":
        return <h1>Waiting...</h1>;
      default:
        return (
          <div className="default-content">
            <h5 className="card-title">Select an Option</h5>
            <p className="card-text">
              Please select an option from the sidebar
            </p>
          </div>
        );
    }
  };

  // Cập nhật tiêu đề hiển thị
  const getTitle = (type) => {
    if (type === "Analytics") return "Thống kê";
    if (type === "User Management") return "Quản lý Người dùng";
    if (type === "Blog") return "Quản lý Bài viết";
    if (type === "Comment") return "Quản lý Bình luận";
    if (type === "Category") return "Quản lý Danh mục";
    if (type === "Vaccine") return "Quản lý Vaccine";
    if (type === "VaccineSchedule") return "Quản lý Lịch tiêm";
    if (type === "Favorite") return "Quản lý Yêu thích";
    return type;
  };

  const title = getTitle(type);

  return (
    <div>
      <div className="mb-5">
        <h3>{title}</h3>
        <p className="mouse-pointer">
          <a href="/">Home</a>
          <LuDot />
          {title}
        </p>
      </div>
      <div className="card shadow-lg" style={{ height: "max-content" }}>
        <div className="card-body">{renderCard(type)}</div>
      </div>
    </div>
  );
};

export default DashboardCard;
