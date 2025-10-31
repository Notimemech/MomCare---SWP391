// src/Journal/JournalForm.js
import { useState } from "react";

export default function JournalForm({ onSubmit }) {
  const [form, setForm] = useState({
    Symptoms: "",
    Mood: "",
    Weight: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
    setForm({ Symptoms: "", Mood: "", Weight: "" });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-4 shadow-sm mb-4 border-0">
      <h5 className="mb-3 text-primary fw-bold">🩺 Ghi nhật ký hôm nay</h5>
      <div className="row g-3">
        <div className="col-md-4">
          <input
            name="Symptoms"
            value={form.Symptoms}
            onChange={handleChange}
            placeholder="Triệu chứng (vd: mệt, đau lưng...)"
            className="form-control"
            required
          />
        </div>
        <div className="col-md-4">
          <input
            name="Mood"
            value={form.Mood}
            onChange={handleChange}
            placeholder="Tâm trạng (vd: vui vẻ, lo lắng...)"
            className="form-control"
            required
          />
        </div>
        <div className="col-md-4">
          <input
            type="number"
            name="Weight"
            value={form.Weight}
            onChange={handleChange}
            placeholder="Cân nặng (kg)"
            className="form-control"
            required
          />
        </div>
      </div>
      <button type="submit" className="btn btn-primary mt-3 w-100 fw-semibold">
        💾 Lưu nhật ký
      </button>
    </form>
  );
}
