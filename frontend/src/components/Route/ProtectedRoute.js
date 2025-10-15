import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export const ProtectedRoute = () => {
  const { isLogin } = useAuth();
  return isLogin ? <Outlet /> : <Navigate to="/login" replace />;
};