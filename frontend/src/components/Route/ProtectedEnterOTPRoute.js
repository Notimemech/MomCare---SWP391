import { Navigate } from "react-router-dom";

export const ProtectedEnterOTPRoute = ({ children }) => {
  const hasRequestedOTP = localStorage.getItem("hasRequestedOTP");

  if (hasRequestedOTP == null) {
    // Chưa gửi yêu cầu OTP → redirect về forgot-password
    return <Navigate to="/forgot-password" />;
  }

  return children;
};
