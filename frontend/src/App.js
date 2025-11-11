import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast"; // <-- 1. ĐÃ THÊM IMPORT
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
import { DashboardPage } from "./pages/Dashboard/DashboardPage"; //
import { ProtectedAdminRoute } from "./components/Route/ProtectedAdminRoute";
import { OvulationCal } from "./pages/Service/OvulationCal";
import { ChatPage } from "./pages/Chat/ChatPage";
import { FavoritePage } from "./components/Favorite/FavoritePage"; //
import { EstimateDoB } from "./pages/Service/EstimatedDoB";
import { EstimatedWeight } from "./pages/Service/EstimatedWeight";
import { LayoutDefaultChat } from "./layouts/LayoutDefaultChat";
import { GroupPage } from "./pages/Chat/GroupPage";
import { GroupChat } from "./pages/Chat/components/GroupChat";
import { ServicePage } from "./pages/Service/Service";
import { JournalPage } from "./pages/Journal/JournalPage";
import { VaccineScheduleCal } from "./pages/Service/VaccineScheduleCal";

import { SearchResultsPage } from "./pages/Blog/SearchResults";
import { TermOfUse } from "./pages/Policy/TermOfUse";
import { Policy } from "./pages/Policy/Policy";
import { EditorialPolicy } from "./pages/Policy/EditorialPolicy";
import { QA } from "./pages/Policy/QA";
import { Standard } from "./pages/Policy/Standard";
import { GrowthLog } from "./pages/Service/GrowthLog";
import CommentManagement from "./pages/Dashboard/components/CommentManagement";
import ChatbotPage from "./pages/ChatbotPage/ChatbotPage";

import { FetalKick } from "./pages/Service/FetalKick";
import { AboutPage } from "./pages/About/AboutPage";

function App() {
  return (
    <>
      {/* 2. ĐÃ THÊM TOASTER VÀO ĐÂY */}
      <Toaster position="bottom-right" reverseOrder={false} />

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
            <Route path="category/:id" element={<CategoryPage />} />
            <Route path="users" element={<UserPage />} />
            <Route path="blog" element={<BlogGrid />} />
            <Route path="blog/:id" element={<BlogDetails />} />
            <Route path="/forum" element={<ForumList />} />
            <Route path="/forum/:id" element={<ForumDetail />} />
            <Route path="services" element={<ServicePage />} />
            <Route path="about" element={<AboutPage />} />

            {/* --- PHẦN ROUTE ĐÃ GỘP TỪ 2 NHÁNH --- */}
            {/* Route từ nhánh dev */}
            <Route path="/term" element={<TermOfUse />} />
            <Route path="/policy" element={<Policy />} />
            <Route path="/editorial" element={<EditorialPolicy />} />
            <Route path="/qa" element={<QA />} />
            <Route path="/standard" element={<Standard />} />
            {/* Route từ nhánh của bạn */}
            <Route path="search" element={<SearchResultsPage />} />
            {/* --- KẾT THÚC PHẦN GỘP --- */}

            {/* Các route CẦN ĐĂNG NHẬP và dùng LayoutDefault */}
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<ProfilePage />} />
              <Route path="my-favorites" element={<FavoritePage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="my-favorites" element={<FavoritePage />} /> {/* */}
              {/* Route Dashboard (cho Admin, cũng dùng LayoutDefault) */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="dashboard" element={<DashboardPage />} /> {/* */}
                {/* Thêm route cho trang Comment Management */}
                <Route
                  path="dashboard/comment"
                  element={<CommentManagement />}
                />
              </Route>
              <Route path="ovulation" element={<OvulationCal />} />
              <Route path="caldob" element={<EstimateDoB />} />
              <Route path="calweight" element={<EstimatedWeight />} />
              <Route path="schedule" element={<VaccineScheduleCal />} />z
            </Route>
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
            <Route path="chatbot" element={<ChatbotPage />} />
          </Route>

          {/* FetalKick (kickcount) */}
          <Route path="ovulation" element={<OvulationCal />} />
          <Route path="caldob" element={<EstimateDoB />} />
          <Route path="calweight" element={<EstimatedWeight />} />
          <Route path="kickcount" element={<FetalKick />} />
          <Route path="growthlog" element={<GrowthLog />} />

          {/* Route lỗi 404 (luôn ở cuối cùng) */}
          <Route path="*" element={<Error404Page />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
