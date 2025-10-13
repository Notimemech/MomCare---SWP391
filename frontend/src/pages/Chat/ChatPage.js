import { SideMenu } from "./components/SideMenu"
import { UserChat } from "./components/UserChat"
import { Helmet } from 'react-helmet';

export const ChatPage = () => {
  return (
    <>
      <Helmet>
        <link href="/assets/libs/magnific-popup/magnific-popup.css" rel="stylesheet" />
        <link rel="stylesheet" href="assets/libs/owl.carousel/assets/owl.carousel.min.css" />
        <link rel="stylesheet" href="assets/libs/owl.carousel/assets/owl.theme.default.min.css" />
        <link href="assets/css/bootstrap.min.css" id="bootstrap-style" rel="stylesheet" />
        <link href="assets/css/icons.min.css" rel="stylesheet" />
        <link href="assets/css/app.min.css" id="app-style" rel="stylesheet" />
      </Helmet>
      <div className="layout-wrapper d-lg-flex">
        <SideMenu />
        <UserChat />
      </div>
    </>
  )
}