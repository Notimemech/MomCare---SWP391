import React from "react";
import UserManagement from "./components/UserManagement";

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
      case "dashboard":
        return (
          <UserManagement userList={user}/>
        );
      case "setting":
        return <h1>Waiting...</h1>;
      case "logout":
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
    <div className="card shadow-lg" style={{ width: "100rem", height: "100rem" }}>
      <div className="card-body">{renderCard()}</div>
    </div>
  );
};

export default DashboardCard;
