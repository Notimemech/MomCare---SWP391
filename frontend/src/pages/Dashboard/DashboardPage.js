import DashboardCard from "./DashboardCard";
import SideBar from "./SideBar";

export const DashboardPage = () => {
  return (
    <>
      <h1>Trang Dashboard</h1>
      <div className="d-flex">
        <div className="side-wrapper">
          <SideBar />
        </div>
        <DashboardCard />

      </div>
    </>
  );
};
