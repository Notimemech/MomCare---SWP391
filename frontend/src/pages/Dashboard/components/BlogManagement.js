import React, { useEffect, useState } from "react";
import { LuPen, LuTrash2, LuPlus, LuSearch } from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [editingBlog, setEditingBlog] = useState(null);
  const [newBlog, setNewBlog] = useState({
    Title: "",
    Description: "",
    Image: "",
    Content: "",
  });

  // 🧩 Lấy danh sách blog
  const fetchBlogs = async () => {
    try {
      const res = await api.get("/blog");
      console.log("📦 Dữ liệu nhận về từ API:", res.data); // 👈 để xem rõ cấu trúc

      // fix chính ở đây:
      const list = res.data?.data || res.data || [];

      setBlogs(list);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài viết:", error);
      toast.error("Không thể tải danh sách bài viết!");
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/blog/categories");
      setCategories(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  };

  useEffect(() => {
    fetchBlogs();
    fetchCategories();
  }, []);
  // 🧩 Thêm / cập nhật bài viết
  const handleSave = async () => {
    try {
      if (!newBlog.Title.trim()) return toast.error("Vui lòng nhập tiêu đề!");
      if (!newBlog.Description.trim())
        return toast.error("Vui lòng nhập mô tả ngắn!");

      if (editingBlog) {
        // cập nhật
        await api.put(`/blog/${editingBlog.ContentID}`, newBlog);
        toast.success("Cập nhật bài viết thành công!");
      } else {
        // thêm mới
        await api.post(`/blog`, newBlog);
        toast.success("Thêm bài viết thành công!");
      }

      setNewBlog({ Title: "", Description: "", Image: "", Content: "" });
      setEditingBlog(null);
      fetchBlogs();
    } catch (err) {
      console.error("Lỗi khi lưu bài viết:", err);
      toast.error("Lỗi khi lưu bài viết!");
    }
  };

  // 🧩 Xóa bài viết
  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa bài viết này?")) return;
    try {
      await api.delete(`/blog/${id}`);
      toast.success("Đã xóa bài viết!");
      fetchBlogs();
    } catch (error) {
      console.error("Lỗi khi xóa bài viết:", error);
      toast.error("Không thể xóa bài viết!");
    }
  };

  const filteredBlogs = blogs.filter((b) =>
    b.Title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="table-responsive scrollbar mt-4">
      {/* Thanh tìm kiếm và nút thêm */}
      <div className="d-flex justify-content-between align-items-center mb-3 px-2">
        <div className="position-relative search-wrapper">
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="search-dashboard ps-5 py-2"
            placeholder="Tìm bài viết..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => {
            setEditingBlog(null);
            setNewBlog({ Title: "", Description: "", Image: "", Content: "" });
          }}
        >
          <LuPlus /> Thêm bài viết
        </button>
      </div>

      {/* Form thêm / sửa bài viết */}
      {(editingBlog || newBlog.Title || newBlog.Description) && (
        <div className="border rounded p-3 mb-4 bg-light">
          <h5>{editingBlog ? "Cập nhật bài viết" : "Thêm bài viết mới"}</h5>

          <input
            className="form-control mb-2"
            placeholder="Tiêu đề"
            value={newBlog.Title}
            onChange={(e) => setNewBlog({ ...newBlog, Title: e.target.value })}
          />
          <input
            className="form-control mb-2"
            placeholder="Mô tả ngắn"
            value={newBlog.Description}
            onChange={(e) =>
              setNewBlog({ ...newBlog, Description: e.target.value })
            }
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

          <input
            className="form-control mb-2"
            placeholder="Ảnh (URL)"
            value={newBlog.Image}
            onChange={(e) => setNewBlog({ ...newBlog, Image: e.target.value })}
          />
          <textarea
            className="form-control mb-2"
            rows="4"
            placeholder="Nội dung bài viết..."
            value={newBlog.Content}
            onChange={(e) =>
              setNewBlog({ ...newBlog, Content: e.target.value })
            }
          />

          <button className="btn btn-success me-2" onClick={handleSave}>
            Lưu
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setEditingBlog(null);
              setNewBlog({
                Title: "",
                Description: "",
                Image: "",
                Content: "",
              });
            }}
          >
            Hủy
          </button>
        </div>
      )}

      {/* Bảng danh sách bài viết */}
      <table className="table table-hover">
        <thead>
          <tr className="bg-gray-5">
            <th>Tiêu đề</th>
            <th>Mô tả</th>
            <th>Ngày tạo</th>
            <th className="text-end">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredBlogs.map((b) => (
            <tr key={b.ContentID}>
              <td>{b.Title}</td>
              <td>{b.Description}</td>
              <td>{new Date(b.CreatedAt).toLocaleDateString()}</td>
              <td className="text-end">
                <button
                  className="btn btn-sm btn-outline-primary me-2"
                  onClick={() => {
                    setEditingBlog(b);
                    setNewBlog({
                      Title: b.Title,
                      Description: b.Description,
                      CategoryID: b.CategoryID || "",
                    });
                  }}
                >
                  <LuPen /> Sửa
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDelete(b.ContentID)}
                >
                  <LuTrash2 /> Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BlogManagement;
