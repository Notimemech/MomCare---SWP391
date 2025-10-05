import { useAuth } from "../../hooks/useAuth";

export const HeaderAccount = () => {
  const { isLogin, infoUser } = useAuth();

  return (
    <>
      <li className="btn-area" style={{ position: "relative" }}>
        <div class="menu-links navbar-collapse collapse" id="menuDropdown">
          <ul class="nav navbar-nav">
            <li>
              <i class="fas fa-user" style={{ fontSize: "20px" }}></i>
              {isLogin ? (
                <>
                  <ul class="sub-menu left" style={{ position: "absolute", top: "35px", left: "-88px", width: "auto" }}>
                    <li><a href="/profile"><span>Profile</span></a></li>
                    <li><a href="/logout"><span>Logout</span></a></li>
                  </ul>
                </>
              ) : (
                <>
                  <ul class="sub-menu left" style={{ position: "absolute", top: "35px", left: "-88px", width: "auto" }}>
                    <li><a href="/login"><span>Login</span></a></li>
                    <li><a href="/register"><span>Register</span></a></li>
                  </ul>
                </>)}
            </li>
          </ul>
        </div>
      </li>
    </>
  )
}