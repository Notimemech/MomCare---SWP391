import { useState } from "react";
import DashboardCard from "./DashboardCard";
import SideBar from "./SideBar";

export const DashboardPage = () => {
  const [selectedType, setSelectedType] = useState("dashboard");

  const handleTypeSelect=(type) => {
    setSelectedType(type)
  }

  return (
    <>
      <h1>Trang Dashboard</h1>
      <div className="dashboard-container d-flex">
        <div className="side-wrapper">
          <SideBar onSelectedType={handleTypeSelect} selectedType={selectedType}/>
        </div>
        <DashboardCard type={selectedType}/>

      </div>
    </>
  );
};
