import { NavLink } from "react-router-dom";

export const SideMenu = () => {
  return (
    <div>
      <div className="navbar-brand-box">
        <NavLink to="/" className="">
          <span className="logo-sm">
            <img src="http://localhost:3000/images/favicon.png" alt="" height="30" />
          </span>
        </NavLink>
      </div>
    </div>
  );
};
