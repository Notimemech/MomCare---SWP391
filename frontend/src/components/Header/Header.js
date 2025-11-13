import { NavLink, useNavigate } from "react-router-dom";
import { HeaderAccount } from "./HeaderAccount";
import { useAuth } from "../../hooks/useAuth";
import { useState } from "react";

export const Header = () => {
  const { infoUser } = useAuth();
  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  // Thêm state cho search
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Thêm hàm xử lý submit search
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      return;
    }
    // Điều hướng đến trang kết quả tìm kiếm
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery(""); // (Tùy chọn) Xóa ô input sau khi tìm
  };

  return (
    <>
      <header className="header header-transparent rs-nav">
        <div className="sticky-header navbar-expand-lg">
          <div className="menu-bar clearfix">
            <div className="container-fluid clearfix bg-white">
              <div className="menu-logo logo-dark">
                <a href="/">
                  <img src="/images/logo.png" alt="" />
                </a>
              </div>
              <button
                className="navbar-toggler collapsed menuicon justify-content-end"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#menuDropdown"
                aria-controls="menuDropdown"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span></span>
                <span></span>
                <span></span>
              </button>
              <div className="secondary-menu">
                <ul>
                  <li className="num-bx">
                    <a href="tel:(+01)999888777">
                      <i className="fas fa-phone-alt"></i> (024) 7300 5588
                    </a>
                  </li>
                  <li className="search-btn">
                    <form
                      onSubmit={handleSearchSubmit}
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                        position: "relative",
                      }}
                    >
                      <input
                        name="search"
                        type="text"
                        className="form-control"
                        placeholder="Tìm kiếm"
                        style={{ paddingLeft: "40px" }}
                        value={searchQuery} // SỬA
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <i
                        className="ti-search"
                        style={{
                          position: "absolute",
                          top: "35%",
                          left: "15px",
                        }}
                      ></i>
                      {/* (Tùy chọn) Thêm nút submit ẩn hoặc dùng icon làm nút */}
                      <button type="submit" style={{ display: "none" }}>Search</button>
                    </form>
                  </li>
                  <HeaderAccount />
                </ul>
              </div>
              <div
                className="menu-links navbar-collapse collapse justify-content-center"
                id="menuDropdown"
              >
                <div className="menu-logo">
                  <a href="/">
                    <img src="images/logo-white.png" alt="" />
                  </a>
                </div>
                <ul className="nav navbar-nav">
                  <li>
                    <NavLink to="/services">Dịch vụ</NavLink>
                  </li>

                  <li>
                    <NavLink to="/blog">Bài viết</NavLink>
                  </li>

                  <li>
                    <NavLink to="/forum">Diễn đàn</NavLink>
                  </li>

                  <li>
                    <NavLink to="/about">Giới thiệu</NavLink>
                  </li>

                  <li>
                    <NavLink to="/chat">Tư vấn</NavLink>
                  </li>
                  <li>
                    <NavLink to="/chatbot">Trợ Lý AI</NavLink>
                  </li>
                  {isExpertOrAdmin ? (
                    <>
                      <li>
                        <NavLink to="/dashboard">Quản lý</NavLink>
                      </li>
                    </>
                  ) : (
                    <></>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
