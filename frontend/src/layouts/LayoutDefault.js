import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "../components/Footer/Footer";
import { Header } from "../components/Header/Header";

export const LayoutDefault = () => {
  const location = useLocation();
  const pathStyle = {
    "/dashboard": {},
    "/": {
      paddingTop: "100px",
      paddingBottom: "100px",
      maxWidth: "1200px",
      margin: "0 auto",
    },
    default: {
      paddingTop: "100px",
      paddingBottom: "100px",
      maxWidth: "1200px",
      margin: "0 auto",
    },
  };

  const mainStyle = pathStyle[location.pathname] || location.default;

  const noFooterPaths = ['/dashboard', '/profile'];
  const showFooter = !noFooterPaths.includes(location.pathname);

  return (
    <>
      <div className="fixed-top">
        <Header />
      </div>
      <main
        style={mainStyle}
      >
        <Outlet />
      </main>

      {showFooter && <Footer />}
    </>
  );
};
