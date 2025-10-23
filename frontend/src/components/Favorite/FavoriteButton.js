import React, { useState, useEffect } from "react";
import { LuHeart } from "react-icons/lu";
import { useAuth } from "../../hooks/useAuth"; // Giả định đường dẫn tới hook useAuth
import api from "../../libs/api"; // Import file api.js của bạn
import toast from "react-hot-toast";

export const FavoriteButton = ({ contentId }) => {
  const { infoUser } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Kiểm tra trạng thái yêu thích khi component được tải
  useEffect(() => {
    // Chỉ chạy nếu đã có contentId và thông tin người dùng
    if (infoUser && contentId) {
      setIsLoading(true);
      const fetchStatus = async () => {
        try {
          const res = await api.get(
            `/favorites/check/${infoUser.UserID}/${contentId}`
          );
          setIsFavorited(res.isFavorited);
        } catch (error) {
          console.error("Lỗi khi kiểm tra favorite:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchStatus();
    } else {
      setIsLoading(false);
    }
  }, [contentId, infoUser]);

  // 2. Xử lý khi nhấn nút toggle
  const handleToggleFavorite = async (e) => {
    e.preventDefault(); // Ngăn chặn sự kiện click của thẻ cha (nếu có)
    setIsLoading(true);

    try {
      const res = await api.post("/favorites/toggle", {
        userId: infoUser.UserID,
        contentId: contentId,
      });

      // Cập nhật trạng thái mới dựa trên phản hồi
      if (res.status === "added") {
        setIsFavorited(true);
        toast.success(res.message);
      } else {
        setIsFavorited(false);
        toast.success(res.message);
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi!");
    } finally {
      setIsLoading(false);
    }
  };

  // Nếu chưa đăng nhập, không hiển thị nút
  if (!infoUser) {
    return null;
  }

  // CSS cho nút, bạn có thể tách ra file CSS riêng
  const buttonStyle = {
    position: "absolute",
    top: "10px",
    right: "10px",
    zIndex: 10,
    background: "rgba(255, 255, 255, 0.7)",
    border: "none",
    borderRadius: "50%",
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  };

  return (
    <button
      style={buttonStyle}
      onClick={handleToggleFavorite}
      disabled={isLoading}
      title={isFavorited ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
    >
      <LuHeart
        size={22}
        color={isFavorited ? "red" : "#333"}
        fill={isFavorited ? "red" : "none"}
      />
    </button>
  );
};