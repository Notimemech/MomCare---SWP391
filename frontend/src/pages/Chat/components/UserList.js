import { useEffect, useRef } from "react";
import { useState } from "react"
import { Link } from "react-router-dom";
import { io } from "socket.io-client";

export const UserListPage = ({ onSelectUser }) => {
  const [moms, setMom] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const socket = useRef(null);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/chat/mom`)
      .then((res) => res.json())
      .then((result) => {
        // Sắp xếp danh sách trước khi set
        const sorted = (Array.isArray(result.data) ? result.data : []).sort(
          (a, b) => new Date(b.messageCreatedAt) - new Date(a.messageCreatedAt)
        );
        setMom(sorted);
      })
      .catch((error) => {
        console.error("Lỗi khi fetch danh sách mom:", error);
        setMom([]); // fallback để tránh undefined
      });
  }, []);

  // Lọc danh sách theo từ khóa tìm kiếm
  const filteredMoms = moms.filter((mom) => {
    const keyword = searchTerm.toLowerCase();
    return (
      mom.Username?.toLowerCase().includes(keyword) ||
      mom.latestMessage?.toLowerCase().includes(keyword)
    );
  });


  // Khởi tạo socket
  useEffect(() => {
    socket.current = io("http://localhost:5000");

    // Lắng nghe tin nhắn mới từ server
    socket.current.on("updateUserList", (data) => {
      setMom((prev) => {
        // tìm user đã có
        const exist = prev.find((m) => m.UserID === data.userId);

        if (exist) {
          // cập nhật tin nhắn mới nhất và đẩy user lên đầu
          const updated = prev
            .map((m) =>
              m.UserID === data.userId
                ? {
                  ...m,
                  latestMessage: data.latestMessage,
                  messageCreatedAt: data.createdAt,
                } // không có gì mới thì giữ nguyên
                : m
            )
            .sort(
              (a, b) =>
                new Date(b.messageCreatedAt) - new Date(a.messageCreatedAt)
            );
          return updated;
        } else {
          return prev; // bên expert nhắn
        }
      });
    });

    return () => socket.current.disconnect();
  }, []);

  return (
    <>
      <div className="chat-leftsidebar me-lg-1 ms-lg-0">
        <div className="tab-content">
          <div className="tab-pane fade show active" id="pills-chat" role="tabpanel" aria-labelledby="pills-chat-tab">

            <div>
              <div className="px-4 pt-4">
                <h4 className="mb-4">Tư vấn</h4>
                <div className="search-box chat-search-box">
                  <div className="input-group mb-3 rounded-3" style={{ display: "flex", alignItems: "center", position: "relative" }}>
                    <span className="" id="basic-addon1" style={{ position: "absolute", top: "5px", left: "10px", zIndex: "999" }}>
                      <i className="ri-search-line search-icon font-size-18"></i>
                    </span>
                    <input type="text" className="form-control bg-light" placeholder="Tìm kiếm"
                      aria-label="Search users" aria-describedby="basic-addon1" style={{ paddingLeft: "40px" }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="chat-message-list px-2 simplebar-scrollable-y" data-simplebar="init">
                <div className="simplebar-wrapper" style={{ margin: "0px -8px" }}>
                  <div className="simplebar-height-auto-observer-wrapper">
                    <div className="simplebar-height-auto-observer"></div>
                  </div>
                  <div className="simplebar-mask">
                    <div className="simplebar-offset" style={{ right: "0px", bottom: "0px" }}>
                      <div className="simplebar-content-wrapper" tabIndex="0" role="region" aria-label="scrollable content"
                        style={{ height: "100%", overflow: "hidden scroll" }}>
                        <div className="simplebar-content" style={{ padding: "0px 8px" }}>

                          {filteredMoms.length > 0 ? (
                            <ul className="list-unstyled chat-list chat-user-list">
                              {filteredMoms.map((mom) => (
                                <li key={mom.UserID} onClick={() => onSelectUser(true)}>
                                  <Link to={`/chat/${mom.UserID}`}>
                                    <div className="d-flex">
                                      <div className="chat-user-img online align-self-center me-3 ms-0">
                                        <img src={mom.Avatar} className="rounded-circle avatar-xs" alt="" />
                                      </div>

                                      <div className="flex-grow-1 overflow-hidden" style={{ width: "80%" }}>
                                        <h5 className="text-truncate font-size-15 mb-1">{mom.Username}</h5>
                                        <p className="chat-user-message text-truncate mb-0">{mom.latestMessage}</p>
                                      </div>
                                      <div className="font-size-11">
                                        {new Date(mom.messageCreatedAt).toLocaleTimeString("vi-VN", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </div>

                                    </div>
                                  </Link>
                                </li>
                              ))}

                            </ul>
                          ) : (
                            <div className="text-center">
                              {searchTerm
                                ? "Không tìm thấy người dùng phù hợp"
                                : "Chưa có tin nhắn nào"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="simplebar-placeholder" style={{ width: "380px", height: "890px" }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}