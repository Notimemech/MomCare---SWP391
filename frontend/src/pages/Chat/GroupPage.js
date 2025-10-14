import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export const GroupPage = () => {
  const { infoUser } = useAuth();

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");

  const groups = [
    {
      id: 1,
      name: "Nhóm Bà Bầu",
      desc: "Nơi chia sẻ kinh nghiệm mang thai và chăm sóc sức khỏe mẹ bầu.",
      image: "https://www.kidsplaza.vn/blog/wp-content/uploads/2023/02/loi-khuyen-cho-ba-bau-3-thang-cuoi-1.jpg",
    },
    {
      id: 2,
      name: "Cộng đồng Mẹ Bỉm Hà Nội",
      desc: "Chia sẻ bí quyết nuôi con và chăm sóc gia đình tại Hà Nội.",
      image: "https://welovesupermom.com/vn/blog/wp-content/uploads/2024/06/me-bim-sua-lam-sang-tao-noi-dung-1.jpg",
    },
    {
      id: 3,
      name: "Chuyên gia Tâm lý Trẻ em",
      desc: "Thảo luận cùng chuyên gia về tâm lý và phát triển trẻ nhỏ.",
      image: "https://tamlyvietphap.vn/wp-content/uploads/2025/01/benh_tam_ly_1609131056.png",
    },
  ];

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      alert("Vui lòng nhập tên nhóm!");
      return;
    }

    const newGroup = {
      name: groupName,
      desc: groupDesc,
      createdAt: new Date(),
    };

    console.log("Dữ liệu nhóm mới:", newGroup);

    // TODO: Gọi API lưu nhóm ở đây
    // await api.createGroup(newGroup);

    // Reset form và đóng modal
    setGroupName("");
    setGroupDesc("");
    setShowModal(false);
  };

  return (
    <div className="w-100 overflow-hidden p-4">
      {isExpertOrAdmin && (
        <>
          <button className="btn btn-primary btn-sm mb-3 float-end" onClick={() => setShowModal(true)}>
            <i className="ri-add-line me-1"></i> Thêm mới nhóm
          </button>

          {/* Modal popup */}
          {showModal && (
            <div
              className="modal fade show"
              style={{
                display: "block",
                backgroundColor: "rgba(0,0,0,0.5)",
              }}
            >
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Tạo nhóm mới</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowModal(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Tên nhóm</label>
                      <input type="text" className="form-control" placeholder="Nhập tên nhóm" onChange={(e) => setGroupName(e.target.value)} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Mô tả</label>
                      <textarea className="form-control" rows="3" placeholder="Nhập mô tả" onChange={(e) => setGroupDesc(e.target.value)}></textarea>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Hủy
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleCreateGroup}>
                      Tạo nhóm
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}


      <h3 className="mb-4 fw-semibold">Danh sách các nhóm chat cộng đồng</h3>

      <div className="row">
        {groups.map((group) => (
          <div key={group.id} className="col-md-4 mb-4">
            <div className="card h-100 border-0 shadow-sm rounded-3 group-card hover-shadow">
              <img
                src={group.image}
                className="card-img-top rounded-top"
                alt={group.name}
                style={{ height: "180px", objectFit: "cover" }}
              />
              <div className="card-body">
                <h5 className="card-title mb-2 text-primary">{group.name}</h5>
                <p className="card-text text-muted small">{group.desc}</p>
                <Link
                  to={`/group/${group.id}`}
                  className="btn btn-outline-primary btn-sm mt-2 w-100"
                >
                  Vào nhóm
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};