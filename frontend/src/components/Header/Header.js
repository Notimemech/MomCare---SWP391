import { NavLink } from "react-router-dom"

export const Header = () => {
  return (
    <>
      <header className="header header-transparent rs-nav">
        <div className="sticky-header navbar-expand-lg">
          <div className="menu-bar clearfix">
            <div className="container-fluid clearfix">
              <div className="menu-logo logo-dark">
                <a href="/"><img src="images/logo.png" alt="" /></a>
              </div>
              <button className="navbar-toggler collapsed menuicon justify-content-end" type="button"
                data-bs-toggle="collapse" data-bs-target="#menuDropdown" aria-controls="menuDropdown"
                aria-expanded="false" aria-label="Toggle navigation">
                <span></span>
                <span></span>
                <span></span>
              </button>
              <div className="secondary-menu">
                <ul>
                  <li className="search-btn"><button id="quikSearchBtn" type="button" className="btn-link"><i
                    className="las la-search"></i></button></li>
                  <li className="num-bx"><a href="tel:(+01)999888777"><i className="fas fa-phone-alt"></i> (+01) 999 888 777</a>
                  </li>
                  <li className="btn-area"><a href="contact-us.html" className="btn btn-primary shadow">CONTACT US <i
                    className="btn-icon-bx fas fa-chevron-right"></i></a></li>
                </ul>
              </div>
              <div className="nav-search-bar">
                <form action="#">
                  <input name="search" defaultValue="" type="text" className="form-control" placeholder="Type to search" />
                  <span><i className="ti-search"></i></span>
                </form>
                <span id="searchRemove"><i className="ti-close"></i></span>
              </div>
              <div className="menu-links navbar-collapse collapse justify-content-end" id="menuDropdown">
                <div className="menu-logo">
                  <a href="index.html"><img src="images/logo-white.png" alt="" /></a>
                </div>
                <ul className="nav navbar-nav">
                  <li>
                    <NavLink
                      to="/"
                    >
                      Home
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/services"
                    >
                      Services
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/category"
                    >
                      Blogs
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/faq"
                    >
                      FAQs
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/chat"
                    >
                      Contact Us
                    </NavLink>
                  </li>
                </ul>
                <ul className="social-media">
                  <li><a target="_blank" href="https://www.facebook.com/" className="btn btn-primary"><i
                    className="fab fa-facebook-f"></i></a></li>
                  <li><a target="_blank" href="https://www.google.com/" className="btn btn-primary"><i
                    className="fab fa-google"></i></a></li>
                  <li><a target="_blank" href="https://www.linkedin.com/" className="btn btn-primary"><i
                    className="fab fa-linkedin-in"></i></a></li>
                  <li><a target="_blank" href="https://twitter.com/" className="btn btn-primary"><i
                    className="fab fa-twitter"></i></a></li>
                </ul>
                <div className="menu-close">
                  <i className="ti-close"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}