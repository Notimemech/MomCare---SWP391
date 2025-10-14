import { Link } from "react-router-dom";

export const GroupPage = () => {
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

  return (
    <div className="w-100 overflow-hidden p-4">
      <h4 className="mb-4 fw-semibold">Danh sách các nhóm chat cộng đồng</h4>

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