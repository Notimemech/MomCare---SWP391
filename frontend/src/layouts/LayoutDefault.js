import { Outlet } from "react-router-dom"
import { Footer } from "../components/Footer/Footer"
import { Header } from "../components/Header/Header"

export const LayoutDefault = () => {
  return (
    <>
      <Header />

      <main style={{ paddingTop: "100px", paddingBottom: "100px", maxWidth: "1200px", margin: "0 auto" }}>
        <Outlet />
      </main>

      <Footer />
    </>
  )
}