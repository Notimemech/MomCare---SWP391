import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { HomePage } from "../../pages/Home/Home";

export const ProtectedAdminRoute = (props) => {
  const { infoUser } = useAuth();

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";
  
  if (isExpertOrAdmin) {
    return <Outlet />;
  } else {
    return <HomePage />;
  }
}