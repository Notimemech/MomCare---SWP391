import { NavLink } from "react-router-dom";
import { LuPanelRight, LuSquarePen, LuTrash2 } from "react-icons/lu";
import { useState } from "react";
import toast from "react-hot-toast"; // ✅ Đổi sang react-hot-toast
import api from "../../../libs/api";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

export const SideMenu = ({
  isCollapsed,
  setIsCollapsed,
  conversations = [],
  onNewChat,
  onSelectConversation,
  selectedConversation,
  fetchConversations,
  onDeleteConversation,
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState(null);

  const handleToggle = () => setIsCollapsed(!isCollapsed);

  const handleDeleteClick = (conv) => {
    setConversationToDelete(conv);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!conversationToDelete) return;

    try {
      const res = await api.delete(
        `/conversationModel/delete/${conversationToDelete.ConversationModelID}`
      );

      if (res.code === 200 || res.status === 200) {
        if (typeof onDeleteConversation === "function") {
          await onDeleteConversation(conversationToDelete.ConversationModelID);
        }

        // ✅ Dùng react-hot-toast
        toast.success("Đã xóa cuộc trò chuyện thành công!", {
          duration: 3000,
        });
      } else {
        toast.error("Không thể xóa, vui lòng thử lại.", {
          duration: 3000,
        });
      }
    } catch (err) {
      console.error("Xóa thất bại:", err);
      toast.error("Đã xảy ra lỗi khi xóa cuộc trò chuyện!", {
        duration: 3000,
      });
    } finally {
      setShowDeleteModal(false);
      setConversationToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setConversationToDelete(null);
  };

  return (
    <>
      <div
        className="d-flex flex-column vh-100 p-2 text-light transition-all"
        style={{ width: "100%" }}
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

        <div className="px-2 mb-3">
          <button
            className={`newchat-btn w-100 h-auto text-start fw-semibold`}
            title="Tạo cuộc trò chuyện mới"
            onClick={onNewChat}
          >
            <LuSquarePen /> {!isCollapsed && "Tạo cuộc trò chuyện mới"}
          </button>
        </div>

        <hr className="text-primary my-1" />

        {/* Danh sách */}
        <div className="flex-grow-1 overflow-auto">
          <div className="list-group list-group-flush">
            {conversations.map((conv) => (
              <div
                key={conv.ConversationModelID}
                className={`d-flex align-items-center justify-content-between list-group-item bg-transparent border-0 rounded-2 mb-1 ${
                  selectedConversation?.ConversationModelID ===
                  conv.ConversationModelID
                    ? "active"
                    : ""
                }`}
                style={{ cursor: "pointer" }}
              >
                <div
                  className="flex-grow-1 text-truncate"
                  onClick={() => onSelectConversation(conv)}
                >
                  {!isCollapsed &&
                    (conv.Name || `Cuộc trò chuyện số ${conv.ConversationModelID}`)}
                </div>

                {!isCollapsed && (
                  <button
                    className="btn btn-sm text-danger border-0 p-0"
                    title="Xóa cuộc trò chuyện"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(conv);
                    }}
                  >
                    <LuTrash2 />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        {!isCollapsed && (
          <div className="mt-auto border-top border-primary pt-3 px-2">
            <h5 className="text-black">MediTro</h5>
          </div>
        )}
      </div>

      {/* Modal xác nhận xóa */}
      <DeleteConfirmModal
        show={showDeleteModal}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        conversationName={conversationToDelete?.Name}
      />
    </>
  );
};
