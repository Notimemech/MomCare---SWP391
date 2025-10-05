import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LayoutDefault } from './layouts/LayoutDefault';
import { HomePage } from './pages/Home/Home';
import { LoginPage } from './pages/Auth/Login';
import { RegisterPage } from './pages/Auth/Register';
import { Error404Page } from './pages/Error/Error404';
import { CategoryPage } from "./pages/Category/Category";
import { UserPage } from "./pages/User/User";
import { ProfilePage } from "./pages/User/Profile";


function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route element={<LayoutDefault />}>
            <Route path="/" element={<HomePage />} />
            <Route path="category" element={<CategoryPage />} />
            <Route path="users" element={<UserPage />} />
          </Route>
          <Route path="*" element={<Error404Page />} />
          <Route path="profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>} />
        </Routes>
        
      </BrowserRouter>
    </>
  )
}

export default App;
