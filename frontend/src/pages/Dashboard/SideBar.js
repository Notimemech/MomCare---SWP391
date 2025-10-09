import React from "react";
import { LuLogOut, LuSettings, LuTable2 } from "react-icons/lu";

const SideBar = ({ onSelectedType, selectedType }) => {
  const handleClick = (type) => {
    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    // Call the original handler
    onSelectedType(type);
  };

  return (
    <div className="d-flex justify-content-center align-items-start vh-100 bg-light position-relative">
      <div className="bg-white p-4 rounded shadow sidebar">
        <button
          onClick={() => {
            handleClick("dashboard");
          }}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg ${
            selectedType === "dashboard" ? "active bg-primary-50" : ""
          }`}
        >
          <LuTable2 className="me-2" />
          Dashboard
        </button>
        <button
          onClick={() => {
            handleClick("setting");
          }}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${
            selectedType === "setting" ? "active bg-primary-50" : ""
          }`}
        >
          <LuSettings className="me-2" />
          Settings
        </button>
        <button
          onClick={() => {
            handleClick("logout");
          }}
          className={`sidebar-item d-flex align-items-center py-2 px-3 rounded-pill hover-bg mt-3 ${
            selectedType === "logout" ? "active bg-primary-50" : ""
          }`}
        >
          <LuLogOut className="me-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default SideBar;
