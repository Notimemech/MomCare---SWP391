import { NavLink } from "react-router-dom";

export const SideMenu = () => {
  return (
    <div className="side-menu flex-lg-column me-lg-1 ms-lg-0" style={{position: "fixed", top: "0", left: "0"}}>
      <div className="navbar-brand-box">
        <NavLink to="/" className="logo logo-dark">
          <span className="logo-sm">
            <img src="http://localhost:3000/images/favicon.png" alt="" height="30" />
          </span>
        </NavLink>
      </div>

      <div className="flex-lg-column my-auto">
        <ul className="nav nav-pills side-menu-nav justify-content-center" role="tablist">
          <li className="nav-item" title="Chats">
            <NavLink
              to="/chat"
              id="pills-chat-tab"
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              <i className="ri-message-3-line"></i>
            </NavLink>
          </li>

          <li className="nav-item" title="Groups">
            <NavLink
              to="/group"
              id="pills-groups-tab"
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              <i className="ri-group-line"></i>
            </NavLink>
          </li>
        </ul>
      </div>
    </div>
  );
};
