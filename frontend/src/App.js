import { BrowserRouter, Route, Routes } from "react-router-dom";
// SỬA 1: Đổi tên LayoutDefault thành tên thực tế nếu khác
import { LayoutDefault } from "./layouts/LayoutDefault"; 
import { HomePage } from "./pages/Home/Home";
import { LoginPage } from "./pages/Auth/Login";
import { RegisterPage } from "./pages/Auth/Register";
import { Error404Page } from "./pages/Error/Error404";
import { CategoryPage } from "./pages/Category/Category";
import { UserPage } from "./pages/User/User";
import { ProfilePage } from "./pages/User/Profile";

import ForumList from "./pages/Forum/ForumList";
import ForumDetail from "./pages/Forum/ForumDetail";
import { BlogGrid } from "./pages/Blog/BlogGrid";
import { BlogDetails } from "./pages/Blog/BlogDetails";
import { ProtectedRoute } from "./components/Route/ProtectedRoute";
import { ForgotPasswordPage } from "./pages/Auth/ForgotPassword";
import { DashboardPage } from "./pages/Dashboard/DashboardPage";
import { ProtectedAdminRoute } from "./components/Route/ProtectedAdminRoute";
import { OvulationCal } from "./pages/Service/OvulationCal";
import { ChatPage } from "./pages/Chat/ChatPage";

// THÊM 1: Import trang FavoritePage (sửa đường dẫn nếu cần)
import { FavoritePage } from "./components/Favorite/FavoritePage"; 

import { EstimateDoB } from "./pages/Service/EstimatedDoB";
import { EstimatedWeight } from "./pages/Service/EstimatedWeight";
// SỬA 2: Đổi tên LayoutDefaultChat thành tên thực tế nếu khác
import { LayoutDefaultChat } from "./layouts/LayoutDefaultChat"; 
import { GroupPage } from "./pages/Chat/GroupPage";
import { GroupChat } from "./pages/Chat/components/GroupChat";
import { ServicePage } from "./pages/Service/Service";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Nhóm route công khai */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />

          {/* Các route dùng LayoutDefault (có header/footer) */}
          <Route element={<LayoutDefault />}>
            <Route path="/" element={<HomePage />} />
            <Route path="category" element={<CategoryPage />} />
            <Route path="users" element={<UserPage />} />
            <Route path="blog" element={<BlogGrid />} />
            <Route path="blog/:id" element={<BlogDetails />} />
            <Route path="/forum" element={<ForumList />} />
            <Route path="/forum/:id" element={<ForumDetail />} />
            <Route path="services" element={<ServicePage />} />

            {/* Các route CẦN ĐĂNG NHẬP và dùng LayoutDefault */}
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<ProfilePage />} />

              {/* THÊM 2: Route cho trang yêu thích */}
              <Route path="my-favorites" element={<FavoritePage />} /> 
              {/* KẾT THÚC THÊM MỚI */}

              {/* Route Dashboard (cho Admin, cũng dùng LayoutDefault) */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="dashboard" element={<DashboardPage />} />
              </Route>
            </Route>

            {/* Các route service công khai khác */}
            <Route path="ovulation" element={<OvulationCal />} />
            <Route path="caldob" element={<EstimateDoB />} />
            <Route path="calweight" element={<EstimatedWeight />} />
          </Route>

          {/* Các route CẦN ĐĂNG NHẬP nhưng dùng LayoutDefaultChat */}
          <Route element={<ProtectedRoute />}>
            <Route element={<LayoutDefaultChat />}>
              <Route path="chat">
                <Route index element={<ChatPage />} />
                <Route path=":id" element={<ChatPage />} />
              </Route>
              <Route path="group">
                <Route index element={<GroupPage />} />
                <Route path=":id" element={<GroupChat />} />
              </Route>
            </Route>
          </Route>

          {/* Route lỗi 404 */}
          <Route path="*" element={<Error404Page />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;