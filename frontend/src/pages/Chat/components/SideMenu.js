export const SideMenu = () => {
  return (
    <>
      <div className="side-menu flex-lg-column me-lg-1 ms-lg-0">
        <div className="navbar-brand-box">
          <a href="/" className="logo logo-dark">
            <span className="logo-sm">
              <img src="images/favicon.png" alt="" height="30"/>
            </span>
          </a>
        </div>

        <div className="flex-lg-column my-auto">
          <ul className="nav nav-pills side-menu-nav justify-content-center" role="tablist">
            <li className="nav-item" data-bs-toggle="tooltip" data-bs-placement="top" title="Chats">
              <a className="nav-link active" id="pills-chat-tab" data-bs-toggle="pill" href="#pills-chat" role="tab">
                <i className="ri-message-3-line"></i>
              </a>
            </li>
            <li className="nav-item" data-bs-toggle="tooltip" data-bs-placement="top" title="Groups">
              <a className="nav-link" id="pills-groups-tab" data-bs-toggle="pill" href="#pills-groups" role="tab">
                <i className="ri-group-line"></i>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </>
  )
}