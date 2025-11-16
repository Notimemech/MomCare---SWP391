import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { CiSettings } from "react-icons/ci";

export const GroupPage = () => {
  const { infoUser } = useAuth();

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [groups, setGroup] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [editGroup, setEditGroup] = useState(null);

  // Xử lý upload ảnh
  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert("Vui lòng nhập tên nhóm!");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);
    const response = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
      method: "POST",
      body: uploadData,
    });

    const data = await response.json();

    const newGroup = {
      Name: groupName,
      Description: groupDesc,
      Image: `${data.location}`
    };

    await fetch(`${process.env.REACT_APP_API_URL}/chat/group`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGroup),
    });

    // Reset form và đóng modal
    setGroupName("");
    setGroupDesc("");
    setShowModal(false);
    fetchGroup();
  };

  const fetchGroup = async () => {

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/group`);
      const result = await res.json();
      setGroup(result.data);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, []);

  const handleUpdateGroup = async () => {

    let imageUrl = editGroup.Image; // giữ ảnh cũ mặc định

    // Nếu có chọn ảnh mới thì upload
    if (file) {
      const uploadData = new FormData();
      uploadData.append("file", file);
      const response = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();
      imageUrl = data.location; // dùng ảnh mới
    }

    const updatedGroup = {
      Name: groupName || editGroup.Name,
      Description: groupDesc || editGroup.Description,
      Image: imageUrl,
    };

    await fetch(`${process.env.REACT_APP_API_URL}/chat/group/${editGroup.ConversationID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedGroup),
    });

    // Reset form và đóng modal
    setGroupName("");
    setGroupDesc("");
    setIsEdit(false);
    setFile(null);
    setPreview(null);
    fetchGroup();
  };

  const handleDeleteGroup = async () => {
    const confirmDelete = window.confirm("Bạn có chắc chắn muốn xóa nhóm này không?");
    if (!confirmDelete) return;

    const res = await fetch(`${process.env.REACT_APP_API_URL}/chat/group/${editGroup.ConversationID}`, {
      method: "DELETE",
    });

    if (res.ok) {
      alert("Đã xóa nhóm thành công!");
      // Cập nhật lại danh sách nhóm và xóa modal
      setIsEdit(false);
      fetchGroup();
    } else {
      const errorData = await res.json();
      alert(errorData.message || "Xóa nhóm thất bại!");
    }
  }

  return (
    <div className="w-100 overflow-hidden p-4">
      {isExpertOrAdmin && (
        <>
          <button className="btn btn-primary btn-sm mb-3 float-end" onClick={() => setShowModal(true)}>
            <i className="ri-add-line me-1"></i> Thêm mới nhóm
          </button>

          {/* Modal popup Create */}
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

                    {/* Input ảnh */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="block w-full text-sm text-gray-700 border rounded-md p-2"
                      style={{ margin: "40px 0" }}
                    />

                    {/* Preview */}
                    {preview && (
                      <div className="text-left">
                        <img
                          src={preview}
                          alt="preview"
                          className="object-cover rounded-lg border"
                          style={{ width: "200px", height: "auto" }}
                        />
                      </div>
                    )}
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

          {/* Modal popup Update and Delete */}
          {isEdit && (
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
                    <h5 className="modal-title">Cập nhật nhóm</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setIsEdit(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Tên nhóm</label>
                      <input type="text" className="form-control" placeholder="Nhập tên nhóm" onChange={(e) => setGroupName(e.target.value)} defaultValue={editGroup.Name} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Mô tả</label>
                      <textarea className="form-control" rows="3" placeholder="Nhập mô tả" onChange={(e) => setGroupDesc(e.target.value)} defaultValue={editGroup.Description}></textarea>
                    </div>

                    {/* Input ảnh */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="block w-full text-sm text-gray-700 border rounded-md p-2"
                      style={{ margin: "40px 0" }}
                    />

                    {/* Preview */}
                    {preview ? (
                      <div className="text-left">
                        <img
                          src={preview}
                          alt="preview"
                          className="object-cover rounded-lg border"
                          style={{ width: "200px", height: "auto" }}
                        />
                      </div>
                    ) : (
                      <div className="text-left">
                        {editGroup.Image ? (
                          <img
                            src={editGroup.Image}
                            alt="preview"
                            className="object-cover rounded-lg border"
                            style={{ width: "200px", height: "auto" }}
                          />
                        ) : (
                          <p>Chưa có ảnh bìa</p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setIsEdit(false)}
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={handleDeleteGroup}
                    >
                      Xóa
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleUpdateGroup}>
                      Cập nhật nhóm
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
          <div key={group.ConversationID} className="col-md-4 mb-4">
            <div className="card h-100 border-0 shadow-sm rounded-3 group-card hover-shadow">
              {isExpertOrAdmin && (
                <CiSettings
                  style={{ position: "absolute", top: "10px", right: "10px", cursor: "pointer", color: "black" }}
                  size={18}
                  onClick={() => {
                    setIsEdit(true);
                    setEditGroup(group);
                    setFile(null);
                    setPreview(null);
                  }}
                />
              )}
              <img
                src={group.Image}
                className="card-img-top rounded-top"
                alt={group.Name}
                style={{ height: "180px", objectFit: "cover" }}
              />
              <div className="card-body">
                <h5 className="card-title mb-2 text-primary">{group.Name}</h5>
                <p className="card-text text-muted small">{group.Description}</p>
                <Link
                  to={`/group/${group.ConversationID}`}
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