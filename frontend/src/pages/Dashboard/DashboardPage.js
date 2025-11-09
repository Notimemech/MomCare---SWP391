import { useState } from "react";
import DashboardCard from "./DashboardCard";

import SideBar from "./SideBar";


export const DashboardPage = () => {
  const [selectedType, setSelectedType] = useState("Analytics");

  const handleTypeSelect = (type) => {
    setSelectedType(type);
  };

  return (
    <div>
      <div className="dashboard-container d-flex">
        <div className="side-wrapper">
          <SideBar
            onSelectedType={handleTypeSelect}
            selectedType={selectedType}
          />
        </div>
        <div className="card-wrapper px-5">
          <DashboardCard type={selectedType} />
        </div>
      </div>
    </div>
  );
};