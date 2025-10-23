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
                      left: "-88px",
                      width: "auto",
                    }}
                  >
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> để điều hướng SPA */}
                      <Link to="/profile">
                        <span>Profile</span>
                      </Link>
                    </li>

                    {/* THÊM MỚI: Liên kết đến trang yêu thích */}
                    <li>
                      <Link to="/my-favorites">
                        <span>My Favorites</span>
                      </Link>
                    </li>
                    {/* KẾT THÚC THÊM MỚI */}

                    <li onClick={handleLogout}>
                      {/* Giữ nguyên thẻ <a> vì nó kích hoạt hàm, không điều hướng */}
                      <a href="#">
                        <span>Logout</span>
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
                      left: "-88px",
                      width: "auto",
                    }}
                  >
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> */}
                      <Link to="/login">
                        <span>Login</span>
                      </Link>
                    </li>
                    <li>
                      {/* SỬA: Dùng <Link> thay vì <a> */}
                      <Link to="/register">
                        <span>Register</span>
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