// HeaderAccount.js

import { useNavigate, Link } from "react-router-dom"; // <-- SỬA: Thêm 'Link'
import { useAuth } from "../../hooks/useAuth";

export const HeaderAccount = () => {
  const { isLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
      credentials: "include", // Gửi kèm token
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          navigate("/login");
        }
      });
  };

  return (
    <>
      <li className="btn-area" style={{ position: "relative" }}>
        <div className="menu-links navbar-collapse collapse" id="menuDropdown">
          <ul className="nav navbar-nav">
            <li>
              <i className="fas fa-user" style={{ fontSize: "20px" }}></i>
              {isLogin ? (
                <>
                  <ul
                    className="sub-menu left"
                    style={{
                      position: "absolute",
                      top: "35px",
                      left: "-180px",
                      width: "200px",
                    }}
                  >
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> để điều hướng SPA */}
                      <Link to="/profile">
                        <span>Hồ sơ</span>
                      </Link>
                    </li>

                    {/* THÊM MỚI: Liên kết đến trang yêu thích */}
                    <li>
                      <Link to="/my-favorites">
                        <span>Bài viết ưa thích</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/journal">
                        <span>Nhật ký</span>
                      </Link>
                    </li>
                    {/* KẾT THÚC THÊM MỚI */}

                    <li onClick={handleLogout}>
                      {/* Giữ nguyên thẻ <a> vì nó kích hoạt hàm, không điều hướng */}
                      <a href="#">
                        <span>Đăng xuất</span>
                      </a>
                    </li>
                  </ul>
                </>
              ) : (
                <>
                  <ul
                    className="sub-menu left"
                    style={{
                      position: "absolute",
                      top: "35px",
                      left: "-180px",
                      width: "200px",
                    }}
                  >
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> */}
                      <Link to="/login">
                        <span>Đăng nhập</span>
                      </Link>
                    </li>
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> */}
                      <Link to="/register">
                        <span>Đăng ký</span>
                      </Link>
                    </li>
                  </ul>
                </>
              )}
            </li>
          </ul>
        </div>
      </li>
    </>
  );
};
