import { Outlet } from "react-router-dom"
import { SideMenu } from "../pages/Chat/components/SideMenu"
import { Helmet } from "react-helmet"

export const LayoutDefaultChat = () => {
  const base = process.env.PUBLIC_URL || "";

  return (
    <>
      <Helmet>
        <link href={`${base}/assets/libs/magnific-popup/magnific-popup.css`} rel="stylesheet" />
        <link rel="stylesheet" href={`${base}/assets/libs/owl.carousel/assets/owl.carousel.min.css`} />
        <link rel="stylesheet" href={`${base}/assets/libs/owl.carousel/assets/owl.theme.default.min.css`} />
        <link href={`${base}/assets/css/bootstrap.min.css`} id="bootstrap-style" rel="stylesheet" />
        <link href={`${base}/assets/css/icons.min.css`} rel="stylesheet" />
        <link href={`${base}/assets/css/app.min.css`} id="app-style" rel="stylesheet" />
      </Helmet>

      <div className="layout-wrapper d-lg-flex">
        <div style={{paddingRight: "75px"}}><SideMenu /></div>
        <Outlet />
      </div>
    </>
  )
}