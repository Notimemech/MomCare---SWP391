// src/Journal/JournalService.js
const API = "http://localhost:5000/api/journal";

// Lấy danh sách journal theo user
export const getJournals = async (userId) => {
  const res = await fetch(`${API}/detail/${userId}`);
  return res.json();
};

export const updateTodayJournal = async (userId, data) => {
  const res = await fetch(
    `http://localhost:5000/api/journal/update/${userId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    }
  );
  return res.json();
};
