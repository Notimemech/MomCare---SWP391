import { NavLink } from "react-router-dom";

export const ServicePage = () => {
  const tools = [
    { 
      link: "ovulation", 
      image: "https://cdn.marrybaby.vn/wp-content/uploads/2021/10/Ovulation.png",
      title: "Tính ngày rụng trứng, thụ thai và tránh thai" 
    },
    { 
      link: "calweight", 
      image: "https://cdn.marrybaby.vn/wp-content/uploads/2023/04/Pregnancy-Weight-Gain.png",
      title: "Công cụ tính cân nặng trong thai kỳ" 
    },
    { 
      link: "caldob", 
      image: "https://cdn.marrybaby.vn/wp-content/uploads/2021/10/Due-Date.png",
      title: "Công cụ tính ngày dự sinh" 
    },
      { 
    link: "growthlog", 
    image: "https://cdn.marrybaby.vn/wp-content/uploads/2023/01/Baby-Growth-Chart.png",
    title: "Biểu đồ tăng trưởng của trẻ em: Chiều cao, cân nặng"
  },
    { 
      link: "schedule", 
      image: "https://cdn.marrybaby.vn/wp-content/uploads/2024/11/Health-Tools-bbvacine-4x.png",
      title: "Công cụ theo dõi lịch tiêm chủng" 
    }
  ];

  return (
    <div className="container py-5">
      <h2 className="text-center mb-5 fw-bold">Danh mục</h2>

      <div className="row g-4">
        {tools.map((tool, index) => (
          <div key={index} className="col-6">
            <NavLink to={`/${tool.link}`}>
              <div
                className="card h-100 text-center border-0 shadow-sm"
                style={{ borderRadius: "15px" }}
              >
                <div
                  className="card-body d-flex align-items-center justify-content-left"
                  style={{ gap: "10px" }}
                >
                  <img
                    src={tool.image}
                    alt={tool.title}
                    className="mb-3"
                    style={{
                      width: "60px",
                      height: "60px",
                      padding: "5px",
                      objectFit: "contain",
                      borderRadius: "50%",
                    }}
                  />
                  <p style={{ fontSize: "18px", color: "black" }}>
                    {tool.title}
                  </p>
                </div>
              </div>
            </NavLink>
          </div>
        ))}
      </div>
    </div>
  );
};
