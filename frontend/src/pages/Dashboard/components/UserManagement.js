import React from "react";
import { LuBan, LuDot, LuPen, LuTrash2 } from "react-icons/lu";

const UserManagement = ({ userList }) => {

  // Thêm cách render theo giá trị roleid
  const roleReturn = (roleid) => {
    if (roleid === 3)
      return (
        <button className="bg-danger-25 px-2 border rounded-2 border-danger text-center text-danger role fw-medium">
          Admin
        </button>
      );
    else if (roleid === 2)
      return (
        <button className="bg-success-25 px-2 border rounded-2 border-success text-center text-success role fw-medium">
          Expert
        </button>
      );
    else
      return (
        <button className="bg-primary-25 text-primary border-primary fw-medium px-2 border rounded-2 border text-center role">
          Mom
        </button>
      );
  };

// Thêm cách render theo giá trị isActive
  const returnIsActive = (isActive) => {
    if (isActive)
      return (
        <button className="bg-success-25 px-2 border rounded-2 border-success text-center text-success role fw-medium">
          Active
        </button>
      );
    else
      return (
        <button className="bg-danger-25 px-2 border rounded-2 border-danger text-center text-danger role fw-medium">
          Banned
        </button>
      );
  };

  return (
    <div className="table-responsive scrollbar">
      <table className="table table-hover">
        <thead>
          <tr>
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
          {userList.map((user) => (
            <tr className="hover-actions-trigger">
              <td className="align-middle text-nowrap">
                <div className="d-flex align-items-center">
                  <div className="avatar avatar-xl">
                    <img
                      className="avatar-dashboard rounded-circle me-2"
                      src={user.Avatar}
                      alt=""
                    />
                  </div>
                  <div className="ms-2">
                    <h6 style={{ margin: "0px", padding: "0px" }}>
                      {user.Username}
                    </h6>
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
              <td className="align-middle text-nowrap">
                {roleReturn(user.RoleID)}
              </td>
              <td className="align-middle" style={{ width: "100px" }}>
                <div className="btn-group btn-group hover-actions end-0">
                  <button
                    className="btn btn-tertiary p-2 rounded-circle me-2 "
                    type="button"
                    data-bs-toggle="tooltip"
                    data-bs-placement="top"
                    title="Delete"
                  >
                    <LuPen
                      style={{
                        fontSize: "1.2rem",
                        color: "black",
                        opacity: "75%",
                        strokeWidth: "3",
                      }}
                    />
                  </button>
                  {user.IsActive && (
                    <button
                      className="btn btn-tertiary p-2 rounded-circle me-2 "
                      type="button"
                      data-bs-toggle="tooltip"
                      data-bs-placement="top"
                      title="Delete"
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

                  <button
                    className="btn btn-tertiary p-2 rounded-circle"
                    type="button"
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
