import React, { useEffect, useState } from "react";
import { LuPen, LuTrash2, LuPlus, LuSearch, LuRotateCcw } from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [newCat, setNewCat] = useState({
    Title: "",
    Description: "",
    Image: "",
  });

  const fetchCategories = async () => {
    try {
      const res = await api.get("/category");

      const list = res.data || [];

      setCategories(list.sort((a, b) => a.CategoryID - b.CategoryID));
    } catch (error) {
      console.error("❌ Lỗi khi tải danh mục:", error);
      toast.error("Không thể tải danh mục!");
    }
  };
  useEffect(() => {
    fetchCategories();
  }, []);

  // Xử lý upload ảnh
  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }

  const handleSave = async () => {
    if (!newCat.Title.trim()) return toast.error("Vui lòng nhập tên danh mục!");

    let imageUrl = newCat.Image; // giữ ảnh cũ mặc định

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

    const payload = {
      Title: newCat.Title.trim(),
      Description: newCat.Description.trim(),
      Image: imageUrl
    };

    console.log(payload);
    
    try {
      if (editingCat) {
        await api.put(`/category/${editingCat.CategoryID}`, payload);
        toast.success("Cập nhật danh mục thành công!");
      } else {
        await api.post(`/category`, payload);
        toast.success("Thêm danh mục thành công!");
      }
      setShowForm(false);
      setEditingCat(null);
      setNewCat({ Title: "", Description: "", Image: "" });
      setFile(null);
      setPreview(null);
      fetchCategories();
    } catch {
      toast.error("Lỗi khi lưu danh mục!");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa danh mục này")) return;

    try {
      await api.delete(`/category/${id}`);
      toast.success("Đã chuyển vào thùng rác");

      setCategories((prev) =>
        prev.map((cat) =>
          cat.CategoryID === id ? { ...cat, IsDelete: 1 } : cat
        )
      );
    } catch (error) {
      console.log("Lỗi khi xóa: ", error);
      toast.error("Không thể xóa danh mục!");
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.put(`/category/restore/${id}`);
      toast.success("Khôi phục danh mục thành công!");
      fetchCategories();
    } catch {
      toast.error("Không thể khôi phục danh mục!");
    }
  };

  const filteredCats = categories.filter((c) => {
    const matchTitle = c.Title?.toLowerCase().includes(search.toLowerCase());
    const isDeleted = c.IsDelete === 1; // DÙNG == để chấp nhận cả "1" hoặc 1
    return matchTitle && (showDeleted ? isDeleted : !isDeleted);
  });

  return (
    <div className="table-responsive scrollbar mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3 px-2">
        <div style={{ width: 280 }} className="position-relative">
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="form-control ps-5 py-2 rounded-pill"
            placeholder="Tìm danh mục..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => setShowDeleted(!showDeleted)}
          >
            {showDeleted ? "Xem danh mục hoạt động" : "Xem danh mục đã xóa"}
          </button>
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => {
              setEditingCat(null);
              setNewCat({ Title: "", Description: "", Image: "" });
              setShowForm(true);
              setFile(null);
              setPreview(null);
            }}
          >
            <LuPlus /> Thêm danh mục
          </button>
        </div>
      </div>

      {showForm && (
        <div className="border rounded p-3 mb-4 bg-light shadow-sm">
          <h5>{editingCat ? "Cập nhật danh mục" : "Thêm danh mục mới"}</h5>
          <input
            className="form-control mb-2"
            placeholder="Tên danh mục"
            value={newCat.Title}
            onChange={(e) => setNewCat({ ...newCat, Title: e.target.value })}
          />
          <textarea
            rows="3"
            className="form-control mb-3"
            placeholder="Mô tả..."
            value={newCat.Description}
            onChange={(e) =>
              setNewCat({ ...newCat, Description: e.target.value })
            }
          />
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
            <>
              <div className="text-left">
                {newCat.Image ? (
                  <img
                    src={newCat.Image}
                    alt="preview"
                    className="object-cover rounded-lg border"
                    style={{ width: "200px", height: "auto" }}
                  />
                ) : (
                  <>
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
                  </>
                )}
              </div>
            </>
          )}

          <div className="d-flex gap-2" style={{ paddingTop: "50px" }}>
            <button className="btn btn-success" onClick={handleSave}>
              Lưu
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setShowForm(false);
                setEditingCat(null);
                setFile(null);
                setPreview(null);
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      <table className="table table-hover align-middle">
        <thead className="table-light text-center">
          <tr>
            <th>ID</th>
            <th>Tên danh mục</th>
            <th>Hình ảnh</th>
            <th>Ngày tạo</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredCats.map((c) => (
            <tr
              key={c.CategoryID}
              className={c.IsDelete ? "table-secondary text-muted" : ""}
            >
              <td className="text-center">{c.CategoryID}</td>
              <td>{c.Title}</td>
              <td>
                {c.Image ? (
                  <img
                    src={c.Image}
                    alt={c.Title}
                    style={{ height: 40, borderRadius: 6 }}
                  />
                ) : (
                  "—"
                )}
              </td>
              <td className="text-center">
                {new Date(c.CreatedAt).toLocaleDateString()}
              </td>
              <td className="text-end">
                {c.IsDelete ? (
                  <button
                    className="btn btn-sm btn-outline-success"
                    title="Khôi phục"
                    onClick={() => handleRestore(c.CategoryID)}
                  >
                    <LuRotateCcw size={18} />
                  </button>
                ) : (
                  <>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      title="Sửa"
                      onClick={() => {
                        setEditingCat(c);
                        setNewCat({
                          Title: c.Title,
                          Description: c.Description || "",
                          Image: c.Image || "",
                        });
                        setShowForm(true);
                      }}
                    >
                      <LuPen size={18} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="Xóa"
                      onClick={() => handleDelete(c.CategoryID)}
                    >
                      <LuTrash2 size={18} />
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {filteredCats.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center text-muted py-3">
                {showDeleted
                  ? "Không có danh mục đã xóa"
                  : "Không có danh mục nào"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CategoryManagement;
