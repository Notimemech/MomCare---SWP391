import { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";

import SideBar from "./SideBar";
import { useAuth } from "../../hooks/useAuth";
import CategoryManagement from "./components/CategoryManagement";

export const DashboardPage = () => {
  const { infoUser } = useAuth();
  const [selectedType, setSelectedType] = useState("");
  const isAdmin = infoUser?.RoleName === "Admin";

  useEffect(() => {
    // Chỉ chạy khi infoUser thay đổi
    if (isAdmin) {
      setSelectedType("Analytics");
    } else {
      setSelectedType("Category");
    }
  }, []);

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