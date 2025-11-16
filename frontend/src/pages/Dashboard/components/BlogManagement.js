import React, { useEffect, useState } from "react";
import { LuPen, LuTrash2, LuPlus, LuSearch, LuRotateCcw } from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import { Editor } from "@tinymce/tinymce-react";

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingBlog, setEditingBlog] = useState(null);
  const [newBlog, setNewBlog] = useState({
    Title: "",
    Description: "",
    CategoryID: "",
  });
  const [search, setSearch] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

  // thêm state điều khiển form
  const [showForm, setShowForm] = useState(false);

  // Lấy danh sách blog
  const fetchBlogs = async () => {
    try {
      const res = await api.get(`/blog?deleted=${showDeleted}`);
      let list = res.data?.data || res.data || [];
      list = list.sort((a, b) => a.ContentID - b.ContentID);
      setBlogs(list);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài viết:", error);
      toast.error("Không thể tải danh sách bài viết!");
    }
  };

  // Lấy danh mục
  const fetchCategories = async () => {
    try {
      const res = await api.get("/blog/categories");
      const list = res.data?.data || res.data || [];
      setCategories(list);
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  };

  useEffect(() => {
    fetchBlogs();
    fetchCategories();
  }, [showDeleted]);

  // Xử lý upload ảnh
  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  // Lưu / Cập nhật bài viết
  const handleSave = async () => {
    try {
      if (!newBlog.Title.trim()) return toast.error("Vui lòng nhập tiêu đề!");
      if (!newBlog.CategoryID) return toast.error("Vui lòng chọn danh mục!");

      let imageUrl = newBlog.Image;

      if (file) {
        const uploadData = new FormData();
        uploadData.append("file", file);
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/upload`,
          {
            method: "POST",
            body: uploadData,
          }
        );

        const data = await response.json();
        imageUrl = data.location;
      }

      const payload = {
        Title: newBlog.Title.trim(),
        Description: newBlog.Description?.trim() || "",
        CategoryID: parseInt(newBlog.CategoryID, 10),
        Image: imageUrl,
      };

      if (editingBlog) {
        await api.put(`/blog/${editingBlog.ContentID}`, payload);
        toast.success("Cập nhật bài viết thành công!");
      } else {
        await api.post(`/blog`, payload);
        toast.success("Thêm bài viết thành công!");
      }

      setNewBlog({ Title: "", Description: "", CategoryID: "" });
      setEditingBlog(null);
      setShowForm(false); // ẩn form sau khi lưu
      fetchBlogs();
    } catch (err) {
      console.error("Lỗi khi lưu bài viết:", err);
      toast.error("Lỗi khi lưu bài viết!");
    }
  };

  // Xóa
  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa bài viết này?")) return;
    try {
      await api.delete(`/blog/${id}`);
      toast.success("Đã chuyển vào thùng rác!");
      fetchBlogs();
    } catch (error) {
      console.error("Lỗi khi xóa bài viết:", error);
      toast.error("Không thể xóa bài viết!");
    }
  };

  // Khôi phục
  const handleRestore = async (id) => {
    try {
      await api.put(`/blog/restore/${id}`);
      toast.success("Đã khôi phục bài viết!");
      fetchBlogs();
    } catch (error) {
      console.error("Lỗi khi khôi phục:", error);
      toast.error("Không thể khôi phục bài viết!");
    }
  };

  // Lọc bài viết
  const filteredBlogs = blogs.filter((b) => {
    const matchesSearch = b.Title?.toLowerCase().includes(search.toLowerCase());
    const matchesDeleted = showDeleted ? b.IsDelete : !b.IsDelete;
    const matchesCategory =
      selectedCategory === "all" || b.CategoryID === parseInt(selectedCategory);
    return matchesSearch && matchesDeleted && matchesCategory;
  });

  const getCategoryName = (id) => {
    const cat = categories.find((c) => c.CategoryID === id);
    return cat ? cat.Title : "—";
  };

  return (
    <div className="table-responsive scrollbar mt-4">
      {/* Thanh tìm kiếm + nút thêm */}
      <div className="d-flex justify-content-between align-items-center mb-3 px-2">
        <div className="d-flex align-items-center gap-2">
          <div className="position-relative" style={{ width: 280 }}>
            <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
            <input
              type="text"
              className="form-control ps-5 py-2 rounded-pill"
              placeholder="Tìm bài viết..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select rounded-pill"
            style={{ width: 200 }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.CategoryID} value={cat.CategoryID}>
                {cat.Title}
              </option>
            ))}
          </select>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => setShowDeleted(!showDeleted)}
          >
            {showDeleted ? " Xem bài viết hoạt động" : " Xem bài viết đã xóa"}
          </button>

          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => {
              setEditingBlog(null);
              setNewBlog({ Title: "", Description: "", CategoryID: "" });
              setShowForm(true); // ✅ bật form khi nhấn "Thêm"
            }}
          >
            <LuPlus /> Thêm bài viết
          </button>
        </div>
      </div>

      {/* Form chỉ hiển thị khi showForm = true */}
      {showForm && (
        <div className="border rounded p-3 mb-4 bg-light shadow-sm">
          <h5 className="mb-3">
            {editingBlog ? "Cập nhật bài viết" : "Thêm bài viết mới"}
          </h5>

          <input
            className="form-control mb-2"
            placeholder="Tiêu đề bài viết"
            value={newBlog.Title}
            onChange={(e) => setNewBlog({ ...newBlog, Title: e.target.value })}
          />

          <select
            className="form-select mb-2"
            value={newBlog.CategoryID || ""}
            onChange={(e) =>
              setNewBlog({ ...newBlog, CategoryID: e.target.value })
            }
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.CategoryID} value={cat.CategoryID}>
                {cat.Title}
              </option>
            ))}
          </select>

          <Editor
            apiKey={process.env.REACT_APP_TINYMCE_API_KEY}
            value={newBlog.Description}
            onEditorChange={(newContent) =>
              setNewBlog({
                ...newBlog,
                Description: newContent,
              })
            }
            init={{
              height: 500,
              menubar: false,
              plugins:
                "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
              toolbar:
                "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat",
              image_title: true,
              automatic_uploads: true,
              file_picker_types: "image",
              images_upload_url: `${process.env.REACT_APP_API_URL}/upload`,
            }}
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
            <div className="text-left">
              {newBlog.Image ? (
                <img
                  src={newBlog.Image}
                  alt="preview"
                  className="object-cover rounded-lg border"
                  style={{ width: "200px", height: "auto" }}
                />
              ) : (
                <p>Chưa có ảnh đại diện</p>
              )}
            </div>
          )}

          <div className="d-flex gap-2" style={{ marginTop: "50px" }}>
            <button className="btn btn-success" onClick={handleSave}>
              Lưu
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setEditingBlog(null);
                setNewBlog({ Title: "", Description: "", CategoryID: "" });
                setShowForm(false); // ẩn form khi hủy
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Bảng danh sách bài viết */}
      <table className="table table-hover align-middle">
        <thead className="table-light text-center align-middle">
          <tr>
            <th>ID</th>
            <th>Tiêu đề</th>
            <th>Danh mục</th>
            <th>Ngày tạo</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredBlogs.map((b) => (
            <tr
              key={b.ContentID}
              className={b.IsDelete ? "table-secondary text-muted" : ""}
            >
              <td className="text-center">{b.ContentID}</td>
              <td>{b.Title}</td>
              <td>{getCategoryName(b.CategoryID)}</td>
              <td className="text-center">
                {new Date(b.CreatedAt).toLocaleDateString()}
              </td>
              <td className="text-end">
                {b.IsDelete ? (
                  <button
                    className="btn btn-sm btn-outline-success"
                    title="Khôi phục bài viết"
                    onClick={() => handleRestore(b.ContentID)}
                  >
                    <LuRotateCcw size={18} />
                  </button>
                ) : (
                  <>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      title="Sửa bài viết"
                      onClick={() => {
                        setEditingBlog(b);
                        setNewBlog({
                          Title: b.Title,
                          Description: b.Description || "",
                          CategoryID: b.CategoryID ? String(b.CategoryID) : "",
                          Image: b.Image,
                        });
                        setShowForm(true); // bật form khi sửa
                      }}
                    >
                      <LuPen size={18} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="Xóa bài viết"
                      onClick={() => handleDelete(b.ContentID)}
                    >
                      <LuTrash2 size={18} />
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}

          {filteredBlogs.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center text-muted py-3">
                {showDeleted
                  ? "Không có bài viết đã xóa"
                  : "Không có bài viết nào"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default BlogManagement;
