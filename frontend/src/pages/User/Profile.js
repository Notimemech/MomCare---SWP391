import React, { useState, useEffect } from "react";
import axios from "axios";

export const ProfilePage = () => {
  const userID = localStorage.getItem("UserID") || 1;
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    Username: "",
    Email: "",
    Phone: "",
    FullName: "",
    DateOfBirth: "",
    Address: "",
    Avatar: "",
  });

  // 🧠 Lấy thông tin user khi vào trang
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/users/detail/${userID}`)
      .then((res) => {
        if (res.data.code === 200) {
          const d = res.data.data;
          setUser(d);
          setFormData({
            Username: d.Username || "",
            Email: d.Email || "",
            Phone: d.Phone || "",
            FullName: d.FullName || "",
            DateOfBirth: d.DateOfBirth ? d.DateOfBirth.split("T")[0] : "",
            Address: d.Address || "",
            Avatar: d.Avatar || "",
          });
        }
      })
      .catch((err) => console.error("Lỗi khi lấy thông tin user:", err));
  }, [userID]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    axios
      .put(`http://localhost:5000/api/users/updateinfor/${userID}`, formData)
      .then((res) => {
        if (res.data.code === 200) {
          alert("Cập nhật thành công!");
          setEditing(false);
          setUser({ ...user, ...formData });
        } else {
          alert("Cập nhật thất bại!");
        }
      })
      .catch((err) => console.error("Lỗi khi cập nhật:", err));
  };

  if (!user) return <p className="loading">Đang tải thông tin...</p>;

  return (
    <section className="profile-page">
      <div className="container">
        <h1 className="profile-title">Thông tin cá nhân</h1>

        <div className="inner-content">

          {/* Ảnh đại diện */}
          <div className="profile-avatar" style={{ textAlign: "center", marginBottom: "20px" }}>
            {user.Avatar ? (
              <img
                src={`http://localhost:5000${user.Avatar}`}
                alt="Avatar"
                style={{ width: "120px", height: "120px", borderRadius: "50%" }}
              />
            ) : (
              <p>Chưa có ảnh đại diện</p>
            )}
          </div>

          {/* Họ tên */}
          <div className="profile-field">
            <label>Họ và tên</label>
            {editing ? (
              <input
                name="FullName"
                value={formData.FullName}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.FullName || "Chưa cập nhật"}</p>
            )}
          </div>

          {/* Ngày sinh */}
          <div className="profile-field">
            <label>Ngày sinh</label>
            {editing ? (
              <input
                type="date"
                name="DateOfBirth"
                value={formData.DateOfBirth}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.DateOfBirth ? user.DateOfBirth.split("T")[0] : "Chưa cập nhật"}</p>
            )}
          </div>

          {/* Địa chỉ */}
          <div className="profile-field">
            <label>Địa chỉ</label>
            {editing ? (
              <input
                name="Address"
                value={formData.Address}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.Address || "Chưa cập nhật"}</p>
            )}
          </div>

          {/* Tên đăng nhập */}
          <div className="profile-field">
            <label>Tên đăng nhập</label>
            {editing ? (
              <input
                name="Username"
                value={formData.Username}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.Username}</p>
            )}
          </div>

          {/* Email */}
          <div className="profile-field">
            <label>Email</label>
            {editing ? (
              <input
                name="Email"
                value={formData.Email}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.Email}</p>
            )}
          </div>

          {/* Số điện thoại */}
          <div className="profile-field">
            <label>Số điện thoại</label>
            {editing ? (
              <input
                name="Phone"
                value={formData.Phone}
                onChange={handleChange}
                className="profile-input"
              />
            ) : (
              <p>{user.Phone}</p>
            )}
          </div>

          {/* Các nút hành động */}
          <div className="profile-actions" style={{ display: "flex", gap: "10px" }}>
            {editing ? (
              <>
                <button className="btn btn-save" onClick={handleSave}>
                  Lưu thay đổi
                </button>
                <button
                  className="btn btn-cancel"
                  onClick={() => setEditing(false)}
                >
                  Hủy
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-edit" onClick={() => setEditing(true)}>
                  Chỉnh sửa
                </button>
                {/* 👇 Nút đổi mật khẩu thêm vào đây */}
                <button className="btn btn-password">
                  Đổi mật khẩu
                </button>
              </>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};
