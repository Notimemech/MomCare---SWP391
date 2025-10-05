import { Navigate } from "react-router-dom";

export const ProtectedResetRoute = ({ children }) => {
  const canResetPassword = localStorage.getItem("canResetPassword");

  if (canResetPassword == null) {
    // Chưa xác nhận OTP → redirect về forgot-password
    return <Navigate to="/forgot-password" />;
  }

  return children;
};
