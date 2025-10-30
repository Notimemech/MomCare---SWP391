import React, { useEffect, useState } from "react";
import { LuPen, LuTrash2, LuPlus, LuSearch, LuRotateCcw } from "react-icons/lu";
import toast from "react-hot-toast";
import api from "../../../libs/api";

const VaccineManagement = () => {
  const [vaccines, setVaccines] = useState([]);
  const [search, setSearch] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    VaccineName: "",
    Pathogen: "",
    Benefit: "",
    Contraindication: "",
    Description: "",
  });

  // 🟢 Lấy danh sách vaccine
  const fetchVaccines = async () => {
    try {
      const res = await api.get("/vaccines?sort=asc");

      if (res?.code === 200) {
        setVaccines(res.data || []);
        console.log("✅ Vaccine loaded:", res.data);
      }
    } catch (error) {
      console.error("❌ Lỗi khi tải vaccine:", error);
      toast.error("Không thể tải dữ liệu vaccine!");
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  // 🟡 Mở form thêm / sửa
  const handleOpenForm = (v = null) => {
    if (v) {
      setEditing(v);
      setForm({
        VaccineName: v.VaccineName || "",
        Pathogen: v.Pathogen || "",
        Benefit: v.Benefit || "",
        Contraindication: v.Contraindication || "",
        Description: v.Description || "",
      });
    } else {
      setEditing(null);
      setForm({
        VaccineName: "",
        Pathogen: "",
        Benefit: "",
        Contraindication: "",
        Description: "",
      });
    }
    setShowForm(true);
  };

  // 🟠 Lưu (thêm hoặc cập nhật)
  const handleSave = async () => {
    try {
      if (!form.VaccineName.trim())
        return toast.error("Tên vaccine là bắt buộc!");

      if (editing) {
        await api.put(`/vaccines/${editing.VaccineID}`, form);
        toast.success("Cập nhật vaccine thành công!");
      } else {
        await api.post("/vaccines", form);
        toast.success("Thêm vaccine thành công!");
      }

      setShowForm(false);
      setEditing(null);
      fetchVaccines();
    } catch (error) {
      console.error("❌ Lỗi khi lưu vaccine:", error);
      toast.error("Không thể lưu vaccine!");
    }
  };

  // 🔴 Xóa mềm
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa vaccine này?")) return;
    try {
      await api.delete(`/vaccines/${id}`);
      toast.success("Đã chuyển vaccine vào thùng rác!");
      fetchVaccines();
    } catch (error) {
      console.error("❌ Lỗi khi xóa vaccine:", error);
      toast.error("Không thể xóa vaccine!");
    }
  };

  // 🟢 Khôi phục
  const handleRestore = async (id) => {
    try {
      await api.put(`/vaccines/restore/${id}`);
      toast.success("Khôi phục vaccine thành công!");
      fetchVaccines();
    } catch (error) {
      console.error("❌ Lỗi khi khôi phục:", error);
      toast.error("Không thể khôi phục vaccine!");
    }
  };

  // 🔍 Lọc vaccine theo trạng thái + tên
  const filteredVaccines = vaccines.filter(
    (v) =>
      v.VaccineName?.toLowerCase().includes(search.toLowerCase()) &&
      (showDeleted ? v.IsDelete : !v.IsDelete)
  );

  return (
    <div className="table-responsive scrollbar mt-4">
      {/* Thanh tìm kiếm + nút thêm */}
      <div className="d-flex justify-content-between align-items-center mb-3 px-2">
        <div
          className="position-relative search-wrapper"
          style={{ width: 280 }}
        >
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="form-control ps-5 py-2 rounded-pill"
            placeholder="Tìm vaccine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => setShowDeleted(!showDeleted)}
          >
            {showDeleted ? "Xem vaccine hoạt động" : "Xem vaccine đã xóa"}
          </button>

          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => handleOpenForm()}
          >
            <LuPlus /> Thêm vaccine
          </button>
        </div>
      </div>

      {/* Form thêm / sửa */}
      {showForm && (
        <div className="border rounded p-3 mb-4 bg-light shadow-sm">
          <h5 className="mb-3">
            {editing ? "Cập nhật vaccine" : "Thêm vaccine mới"}
          </h5>

          <input
            className="form-control mb-2"
            placeholder="Tên vaccine"
            value={form.VaccineName}
            onChange={(e) => setForm({ ...form, VaccineName: e.target.value })}
          />
          <input
            className="form-control mb-2"
            placeholder="Mầm bệnh"
            value={form.Pathogen}
            onChange={(e) => setForm({ ...form, Pathogen: e.target.value })}
          />
          <input
            className="form-control mb-2"
            placeholder="Lợi ích"
            value={form.Benefit}
            onChange={(e) => setForm({ ...form, Benefit: e.target.value })}
          />
          <input
            className="form-control mb-2"
            placeholder="Chống chỉ định"
            value={form.Contraindication}
            onChange={(e) =>
              setForm({ ...form, Contraindication: e.target.value })
            }
          />
          <textarea
            className="form-control mb-3"
            placeholder="Mô tả chi tiết"
            rows="3"
            value={form.Description}
            onChange={(e) => setForm({ ...form, Description: e.target.value })}
          />

          <div className="d-flex gap-2">
            <button className="btn btn-success" onClick={handleSave}>
              Lưu
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Bảng vaccine */}
      <table className="table table-hover align-middle">
        <thead className="table-light text-center align-middle">
          <tr>
            <th>ID</th>
            <th>Tên Vaccine</th>
            <th>Mầm bệnh</th>
            <th>Lợi ích</th>
            <th>Chống chỉ định</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredVaccines.map((v, idx) => (
            <tr
              key={v.VaccineID}
              className={v.IsDelete ? "table-secondary text-muted" : ""}
            >
              <td className="text-center">{v.VaccineID}</td>
              <td>{v.VaccineName}</td>
              <td>{v.Pathogen}</td>
              <td>{v.Benefit}</td>
              <td>{v.Contraindication}</td>
              <td className="text-end">
                {v.IsDelete ? (
                  <button
                    className="btn btn-icon btn-outline-success p-1"
                    title="Khôi phục vaccine"
                    onClick={() => handleRestore(v.VaccineID)}
                    style={{
                      borderRadius: "50%",
                      width: "34px",
                      height: "34px",
                    }}
                  >
                    <LuRotateCcw size={16} />
                  </button>
                ) : (
                  <div className="d-inline-flex gap-1">
                    <button
                      className="btn btn-icon btn-outline-primary p-1"
                      title="Sửa vaccine"
                      onClick={() => handleOpenForm(v)}
                      style={{
                        borderRadius: "50%",
                        width: "34px",
                        height: "34px",
                      }}
                    >
                      <LuPen size={16} />
                    </button>
                    <button
                      className="btn btn-icon btn-outline-danger p-1"
                      title="Xóa vaccine"
                      onClick={() => handleDelete(v.VaccineID)}
                      style={{
                        borderRadius: "50%",
                        width: "34px",
                        height: "34px",
                      }}
                    >
                      <LuTrash2 size={16} />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}

          {filteredVaccines.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center text-muted py-3">
                {showDeleted
                  ? "Không có vaccine đã xóa"
                  : "Không có vaccine nào"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VaccineManagement;
