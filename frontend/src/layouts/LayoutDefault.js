import { Outlet } from "react-router-dom";
import { Footer } from "../components/Footer/Footer";
import { Header } from "../components/Header/Header";

export const LayoutDefault = () => {
  return (
    <>
      <div className="fixed-top">
        <Header />
      </div>

      <main
        style={{
          paddingTop: "100px",
          paddingBottom: "100px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <Outlet />
      </main>

      <Footer />
    </>
  );
};
