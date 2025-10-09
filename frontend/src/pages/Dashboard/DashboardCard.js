import React from "react";
import UserManagement from "./components/UserManagement";
import { LuDot } from "react-icons/lu";

const DashboardCard = ({ type }) => {
  const user = [
    {
      id: 1,
      FullName: "testName",
      Username: "testUsername",
      Email: "asdf@gmail.com",
      Avatar: "/images/name.jpeg",
      RoleID: 1,
      IsActive: true,
    },
    {
      id: 1,
      FullName: "testName2",
      Username: "testUsername2",
      Email: "asdf@gmail.com",
      Avatar: "/images/name.jpeg",
      RoleID: 2,
      IsActive: false,
    },
    {
      id: 1,
      FullName: "testName2",
      Username: "testUsername2",
      Email: "asdf@gmail.com",
      Avatar: "/images/name.jpeg",
      RoleID: 3,
      IsActive: false,
    },
  ];

  const renderCard = () => {
    switch (type) {
      case "Dashboard":
        return <UserManagement userList={user} />;
      case "Setting":
        return <h1>Waiting...</h1>;
      case "Logout":
        return <h1>Waiting...</h1>;
      default:
        return (
          <div className="default-content">
            <h5 className="card-title">Select an Option</h5>
            <p className="card-text">
              Please select an option from the sidebar
            </p>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h3>{type}</h3>
        <p className="mouse-pointer">
          <a href="/">Home</a>
          <LuDot />
          {type}
        </p>
      </div>
      <div className="card shadow-lg" style={{ height: "100rem" }}>
        <div className="card-body">{renderCard()}</div>
      </div>
    </div>
  );
};

export default DashboardCard;
