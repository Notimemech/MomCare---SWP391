import { BrowserRouter, Route, Routes } from "react-router-dom";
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

import { EstimateDoB } from "./pages/Service/EstimatedDoB";
import { EstimatedWeight } from "./pages/Service/EstimatedWeight";
import { FetalKick } from "./pages/Service/FetalKick";
import { LayoutDefaultChat } from "./layouts/LayoutDefaultChat";
import { GroupPage } from "./pages/Chat/GroupPage";
import { GroupChat } from "./pages/Chat/components/GroupChat";
import { ServicePage } from "./pages/Service/Service";
import { TermOfUse } from "./pages/Policy/TermOfUse";
import { Policy } from "./pages/Policy/Policy";
import { EditorialPolicy } from "./pages/Policy/EditorialPolicy";
import { QA } from "./pages/Policy/QA";
import { Standard } from "./pages/Policy/Standard";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Nhóm route công khai */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />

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
            <Route path="/term" element={<TermOfUse />} />
            <Route path="/policy" element={<Policy />} />
            <Route path="/editorial" element={<EditorialPolicy />} />
            <Route path="/qa" element={<QA />} />
            <Route path="/standard" element={<Standard />} />

            <Route element={<ProtectedRoute />}>
              {/* Nhóm route cần đăng nhập */}
              <Route path="profile" element={<ProfilePage />} />

              {/* Nhóm route cần Admin đăng nhập */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="dashboard" element={<DashboardPage />} />
              </Route>
            </Route>

            <Route path="ovulation" element={<OvulationCal />} />
            <Route path="caldob" element={<EstimateDoB />} />
            <Route path="calweight" element={<EstimatedWeight />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<LayoutDefaultChat />}>
              {/* Nhóm route cần đăng nhập nhưng không dùng header và footer*/}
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

          <Route path="ovulation" element={<OvulationCal />} />
          <Route path="caldob" element={<EstimateDoB />} />
          <Route path="calweight" element={<EstimatedWeight />} />
          <Route path="kickcount" element={<FetalKick />} />
          <Route path="*" element={<Error404Page />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
