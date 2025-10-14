import React, { useState } from "react";
import {
  LuBan,
  LuDot,
  LuLaptopMinimalCheck,
  LuPen,
  LuSearch,
  LuTrash2,
} from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import { useAuth } from "../../../hooks/useAuth";

const UserManagement = ({ userList, handleUpdateList }) => {
  const [userEditing, setUserEditing] = useState(0);
  const { infoUser } = useAuth();

  const handleEditing = (UserID) => {
    setUserEditing(UserID === userEditing ? null : UserID);
  };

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

        if (infoUser && infoUser.UserID === userId) {
          if (newRole !== infoUser.RoleID) {
            if (newRole !== 3) {
              toast.success("Role changed! Redirecting...", {
                duration: 2000,
                style: {
                  width: "300px",
                  height: "60px",
                  backgroundColor: "#5bb844ff",
                  color: "white",
                },
              });

              setTimeout(() => {
                //  XÓA TOKEN ĐỂ MẤT QUYỀN
                document.cookie = "token=; Max-Age=0; path=/;";
                localStorage.removeItem("user");
                window.location.href = "/login";
              }, 2000);
            } else {
              window.location.reload();
            }
          }
        } else {
          handleUpdateList();
          setUserEditing(null);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Cập nhật thất bại!");
    }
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
    list: ["Mom", "Expert", "Admin"],
  };
  const status = {
    name: "Status",
    list: ["Active", "Banned"],
  };

  const filterBtn = [role, status];

  return (
    <div className="table-responsive scrollbar">
      {/* Search and filter */}
      <div className="d-flex mt-3 justify-content-between align-items-center px-2">
        <div className="position-relative search-wrapper">
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="search-dashboard ps-5 py-2"
            placeholder="Search..."
          />
        </div>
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
                {filter.name}
              </button>
              <ul
                className="dropdown-menu"
                aria-labelledby={`dropdownBtn-${filter.name}`}
              >
                {filter.list.map((stat, statIndex) => (
                  <li key={`${filter.name}-${statIndex}`}>
                    <a className="dropdown-item" href="/">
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
        <tbody>
          {userList.map((user, index) => (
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
                    className="btn btn-tertiary p-2 rounded-circle me-2 "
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
                  {user.IsActive && (
                    <button
                      className="btn btn-tertiary p-2 rounded-circle me-2 "
                      type="button"
                      id={`ban-btn-${user.UserID}`}
                      data-bs-toggle="tooltip"
                      data-bs-placement="top"
                      title="Ban"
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
                  )}

                  {/* Nút xóa người dùng */}
                  <button
                    className="btn btn-tertiary p-2 rounded-circle"
                    type="button"
                    id={`delete-btn-${user.UserID}`}
                    data-bs-toggle="tooltip"
                    data-bs-placement="top"
                    title="Delete"
                  >
                    <LuTrash2 style={{ fontSize: "1.2rem", color: "black" }} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserManagement;
