import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LayoutDefault } from "./layouts/LayoutDefault";
import { HomePage } from "./pages/Home/Home";
import { LoginPage } from "./pages/Auth/Login";
import { RegisterPage } from "./pages/Auth/Register";
import { Error404Page } from "./pages/Error/Error404";
import { CategoryPage } from "./pages/Category/Category";
import { UserPage } from "./pages/User/User";
import { ProfilePage } from "./pages/User/Profile";

import { BlogGrid } from "./pages/Blog/BlogGrid";
import { BlogDetails } from "./pages/Blog/BlogDetails";
import { ProtectedRoute } from "./components/Route/ProtectedRoute";
import { ForgotPasswordPage } from "./pages/Auth/ForgotPassword";
import { EnterOTPPage } from "./pages/Auth/EnterOTP";
import { ResetPasswordPage } from "./pages/Auth/ResetPassword";
import { ProtectedEnterOTPRoute } from "./components/Route/ProtectedEnterOTPRoute";
import { ProtectedResetRoute } from "./components/Route/ProtectedResetRoute";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="enter-otp" element={
            <ProtectedEnterOTPRoute>
              <EnterOTPPage />
            </ProtectedEnterOTPRoute>
          } />

          <Route path="reset-password" element={
            <ProtectedResetRoute>
              <ResetPasswordPage />
            </ProtectedResetRoute>
          } />

          <Route element={<LayoutDefault />}>
            <Route path="/" element={<HomePage />} />
            <Route path="category" element={<CategoryPage />} />
            <Route path="users" element={<UserPage />} />
            <Route path="blog" element={<BlogGrid />} />
            <Route path="blog/:id" element={<BlogDetails />} />
            <Route path="profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
          </Route>
          <Route path="*" element={<Error404Page />} />
          <Route path="profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>} />
        </Routes>
        
      </BrowserRouter>
    </>
  );
}

export default App;
