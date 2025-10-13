import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "../components/Footer/Footer";
import { Header } from "../components/Header/Header";

export const LayoutDefault = () => {
  const location = useLocation();
  const pathStyle = {
    "/dashboard": {},
    "/": {
      padding: "100px 0",
    },
    "/chat": {
      padding: "100px 0",
    },
    default: {
      padding: "100px 0",
    },
  };

  const mainStyle = pathStyle[location.pathname] || location.default;

  const noFooterPaths = ["/dashboard", "/profile", "/chat"];
  const showFooter = !noFooterPaths.includes(location.pathname);

  return (
    <>
      <div className="fixed-top">
        <Header />
      </div>
      <main style={mainStyle}>
        <Outlet />
      </main>

      {showFooter && <Footer />}
    </>
  );
};
