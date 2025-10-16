import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { HomePage } from "../../pages/Home/Home";

export const ProtectedAdminRoute = (props) => {
  const { infoUser } = useAuth();

  const isAdmin = ("Admin" === infoUser?.RoleName);
  
  if (isAdmin) {
    return <Outlet />;
  } else {
    return <HomePage />;
  }
}