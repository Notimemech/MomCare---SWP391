import { Outlet } from "react-router-dom"
import { Footer } from "../components/Footer/Footer"
import { Header } from "../components/Header/Header"

export const LayoutDefault = () => {
  return (
    <>
      <Header />

      <main style={{ padding: "100px 0" }}>
        <Outlet />
      </main>

      <Footer />
    </>
  )
}