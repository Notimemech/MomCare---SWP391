import React, { useState } from "react";
import {
  LuBan,
  LuCircleX,
  LuDot,
  LuLaptopMinimalCheck,
  LuLockKeyholeOpen,
  LuPen,
  LuSearch,
  LuTrash2,
  LuUserRoundX,
} from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import { useAuth } from "../../../hooks/useAuth";
import Swal from "sweetalert2";

const UserManagement = ({ userList, handleUpdateList }) => {
  const [userEditing, setUserEditing] = useState(0);
  const [filterRole, setFilterRole] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchKeyword, setSearchKeyword] = useState("");
  const { infoUser } = useAuth();

  const handleEditing = (UserID) => {
    setUserEditing(UserID === userEditing ? null : UserID);
  };

  // Sửa role người dùng
  const handleRoleChange = async (userId, newRole) => {
    try {
      const data = await api.put(`/users/updaterole/${userId}`, {
        RoleID: newRole,
      });

      if (data.code === 200) {
        toast.success("Cập nhật thành công!", {
          icon: (
            <LuLaptopMinimalCheck
              style={{ marginLeft: "20px", fontSize: "1.3rem" }}
            />
          ),
          style: {
            width: "300px",
            height: "60px",
            backgroundColor: "#5bb844ff",
            color: "white",
          },
        });

        handleUpdateList();
        setUserEditing(null);
        // window.location.reload();
      }
    } catch (error) {
      console.error(error);
      toast.error("Cập nhật không thành công!", {
        icon: <LuCircleX style={{ marginLeft: "20px", fontSize: "1.3rem" }} />,
        style: {
          width: "300px",
          height: "60px",
          backgroundColor: "#ff4b4b",
          color: "white",
        },
      });
    }
  };

  // Ban người dùng
  const handleActiveChange = async (user) => {
    try {
      let data = null;
      if (user.IsActive === true) {
        data = await api.put(`/users/updateinfor/${user.UserID}`, {
          UserName: user.Username,
          Password: user.Password,
          Email: user.Email,
          IsActive: false,
        });
      } else if (user.IsActive === false) {
        data = await api.put(`/users/updateinfor/${user.UserID}`, {
          UserName: user.Username,
          Password: user.Password,
          Email: user.Email,
          IsActive: true,
        });
      }
      if (data && data.code === 200) {
        toast.success("Cập nhật thành công!", {
          icon: (
            <LuLaptopMinimalCheck
              style={{ marginLeft: "20px", fontSize: "1.3rem" }}
            />
          ),
          style: {
            width: "300px",
            height: "60px",
            backgroundColor: "#5bb844ff",
            color: "white",
          },
        });

        handleUpdateList();
        // window.location.reload();
      }
    } catch (error) {
      console.log("Lỗi khi sửa trạng thái người dùng: ", error);
      toast.error("Cập nhật không thành công!", {
        icon: <LuCircleX style={{ marginLeft: "20px", fontSize: "1.3rem" }} />,
        style: {
          width: "300px",
          height: "60px",
          backgroundColor: "#ff4b4b",
          color: "white",
        },
      });
    }
  };

  //Xóa người dùng
  const deleteUser = async (userId) => {
    try {
      const data = await api.delete(`/users/delete/${userId}`);
      if (data.code === 200) {
        toast.success("Cập nhật thành công!", {
          icon: (
            <LuLaptopMinimalCheck
              style={{ marginLeft: "20px", fontSize: "1.3rem" }}
            />
          ),
          style: {
            width: "300px",
            height: "60px",
            backgroundColor: "#5bb844ff",
            color: "white",
          },
        });
      }
      handleUpdateList();
    } catch (error) {
      console.error("Lỗi khi xóa người dùng:", error);
      toast.error("Cập nhật không thành công!", {
        icon: <LuCircleX style={{ marginLeft: "20px", fontSize: "1.3rem" }} />,
        style: {
          width: "300px",
          height: "60px",
          backgroundColor: "#ff4b4b",
          color: "white",
        },
      });
    }
  };

  // Hiện popup trước khi xóa
  const handleDeleteUser = (user) => {
    Swal.fire({
      title: "Xác nhận xóa?",
      text: `Bạn có chắc chắn muốn xóa người dùng ${user.Username}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      confirmButtonColor: "#565acf",
      cancelButtonText: "Hủy",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteUser(user.UserID);
      }
    });
  };
  // Thêm cách render theo giá trị roleid
  const roleReturn = (roleid) => {
    if (roleid === 3)
      return (
        <button className="bg-danger-25 px-2 border rounded-pill border-danger text-center text-danger role">
          Admin
        </button>
      );
    else if (roleid === 2)
      return (
        <button className="bg-success-25 px-2 border rounded-pill border-success text-center text-success role">
          Expert
        </button>
      );
    else
      return (
        <button className="bg-primary-25 text-primary border-primary px-2 border rounded-pill border text-center role">
          Mom
        </button>
      );
  };

  // Thêm cách render theo giá trị isActive
  const returnIsActive = (isActive) => {
    if (isActive)
      return (
        <button className="bg-success-25 px-2 border rounded-pill border-success text-center text-success role fw-medium">
          Active
        </button>
      );
    else
      return (
        <button className="bg-danger-25 px-2 border rounded-pill border-danger text-center text-danger role fw-medium">
          Banned
        </button>
      );
  };

  const role = {
    name: "Role",
    list: ["All", "Mom", "Expert", "Admin"],
  };
  const status = {
    name: "Status",
    list: ["All", "Active", "Banned"],
  };

  const filteredUsers = userList.filter((user) => {
    // Search filter
    const username = user?.Username?.toLowerCase() || "";
    const email = user?.Email?.toLowerCase() || "";
    const fullName = user?.FullName?.toLowerCase() || "";
    const search = searchKeyword.trim();

    const matchSearch =
      username.includes(search) ||
      email.includes(search) ||
      fullName.includes(search);

    // Role filter
    const matchRole =
      filterRole === "All" ||
      (filterRole === "Admin" && user.RoleID === 3) ||
      (filterRole === "Mom" && user.RoleID === 1) ||
      (filterRole === "Expert" && user.RoleID === 2);

    // Status filter (Active / Banned / All)
    const matchStatus =
      filterStatus === "All" ||
      (filterStatus === "Active" && user.IsActive) ||
      (filterStatus === "Banned" && !user.IsActive);

    return matchSearch && matchRole && matchStatus;
  });

  const filterBtn = [role, status];
  
  // Lấy filter label
  const getFilterLabel = (filter) => {
    if (filter === role) {
      return filterRole === "All" ? "Role: All" : `Role: ${filterRole}`;
    }
    if (filter === status) {
      return filterStatus === "All" ? "Status: All" : `Status: ${filterStatus}`;
    }
  };

  return (
    <div className="table-responsive scrollbar">
      {/* Search and filter */}
      <div className="d-flex mt-3 justify-content-between align-items-center px-2">
        {/* Search */}
        <div className="position-relative search-wrapper">
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="search-dashboard ps-5 py-2"
            placeholder="Search..."
            onChange={(e) => setSearchKeyword(e.target.value.toLowerCase())}
          />
        </div>
        {/* Filter */}
        <div className="d-flex gap-2 justify-content-center">
          {filterBtn.map((filter, index) => (
            <div className="dropdown" key={`dropdown-${index}`}>
              <button
                className="btn btn-white dropdown-toggle border rounded-2 hover-gray"
                type="button"
                id={`dropdownBtn-${filter.name}`}
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                {getFilterLabel(filter)}
              </button>
              <ul
                className="dropdown-menu"
                aria-labelledby={`dropdownBtn-${filter.name}`}
              >
                {filter.list.map((stat, statIndex) => (
                  <li
                    key={`${filter.name}-${statIndex}`}
                    onClick={() => {
                      if (filter === role) setFilterRole(stat);
                      if (filter === status) setFilterStatus(stat);
                    }}
                  >
                    <a className="dropdown-item" href="#">
                      {stat}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Main table content */}
      <table className="table table-hover mt-3">
        <thead>
          <tr className="bg-gray-5">
            <th scope="col" className="fw-bold">
              User
            </th>
            <th scope="col" className="fw-bold">
              Status
            </th>
            <th scope="col" className="fw-bold">
              Role
            </th>
            <th scope="col"> </th>
          </tr>
        </thead>
        <tbody style={{ height: "100px" }}>
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <tr key={user.UserID} className="hover-actions-trigger">
                <td className="align-middle text-nowrap">
                  <div className="d-flex align-items-center">
                    <div className="avatar avatar-xl">
                      <img
                        className="avatar-dashboard rounded-circle me-2"
                        src={user.Avatar}
                        alt={user.Username}
                      />
                    </div>
                    <div className="ms-2 lh-1">
                      <h6 style={{ margin: "0px", padding: "0px" }}>
                        {user.Username}
                      </h6>
                      <p className="m-0 font-size-12px">Id: {user.UserID}</p>
                      <p className="m-0">
                        {user.FullName}
                        <LuDot />
                        {user.Email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="align-middle text-nowrap">
                  {returnIsActive(user.IsActive)}
                </td>
                <td
                  className="align-middle text-nowrap "
                  style={{ width: "120px" }}
                >
                  {userEditing === user.UserID ? (
                    <select
                      className="form-select form-select-sm w-100"
                      defaultValue={user.RoleID}
                      onChange={(e) =>
                        handleRoleChange(user.UserID, e.target.value)
                      }
                    >
                      <option value="1">Mom</option>
                      <option value="2">Expert</option>
                      <option value="3">Admin</option>
                    </select>
                  ) : (
                    roleReturn(user.RoleID)
                  )}
                </td>
                <td className="align-middle" style={{ width: "100px" }}>
                  <div className="btn-group btn-group hover-actions end-0">
                    {/* Nút chỉnh sửa thông tin user */}

                    <button
                      className={`btn btn-tertiary p-2 rounded-circle me-2 ${
                        infoUser?.UserID === user.UserID ? "disabled" : ""
                      }`}
                      type="button"
                      id={`edit-btn-${user.UserID}`}
                      data-bs-toggle="tooltip"
                      data-bs-placement="top"
                      title="Edit Role"
                      onClick={() => {
                        handleEditing(user.UserID);
                      }}
                    >
                      <LuPen
                        style={{
                          fontSize: "1.2rem",
                          color:
                            userEditing === user.UserID ? "#007bff" : "black",
                          opacity: "75%",
                          strokeWidth: "3",
                        }}
                      />
                    </button>

                    {/* Nút ban người dùng */}
                    {user.IsActive ? (
                      <button
                        className={`btn btn-tertiary p-2 rounded-circle me-2 ${
                          infoUser?.UserID === user.UserID ? "disabled" : ""
                        }`}
                        type="button"
                        id={`ban-btn-${user.UserID}`}
                        data-bs-toggle="tooltip"
                        data-bs-placement="top"
                        title="Ban"
                        onClick={() => handleActiveChange(user)}
                      >
                        <LuBan
                          style={{
                            fontSize: "1.2rem",
                            color: "red",
                            opacity: "75%",
                            strokeWidth: "3",
                          }}
                        />
                      </button>
                    ) : (
                      <button
                        className={`btn btn-tertiary p-2 rounded-circle me-2 ${
                          infoUser?.UserID === user.UserID ? "disabled" : ""
                        }`}
                        type="button"
                        id={`ban-btn-${user.UserID}`}
                        data-bs-toggle="tooltip"
                        data-bs-placement="top"
                        title="Ban"
                        onClick={() => handleActiveChange(user)}
                      >
                        <LuLockKeyholeOpen
                          style={{
                            fontSize: "1.2rem",
                            color: "green",
                            opacity: "75%",
                            strokeWidth: "3",
                          }}
                        />
                      </button>
                    )}

                    {/* Nút xóa người dùng */}
                    <button
                      className={`btn btn-tertiary p-2 rounded-circle ${
                        infoUser?.UserID === user.UserID ? "disabled" : ""
                      }`}
                      type="button"
                      id={`delete-btn-${user.UserID}`}
                      data-bs-toggle="tooltip"
                      data-bs-placement="top"
                      title="Delete"
                      onClick={() => {
                        handleDeleteUser(user);
                      }}
                    >
                      <LuTrash2
                        style={{ fontSize: "1.2rem", color: "black" }}
                      />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: "center", padding: "20px" }}>
                <LuUserRoundX style={{fontSize: "1.5rem", color: "red"}}/>
                <br/>
                Không tìm thấy người dùng tương ứng
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserManagement;
