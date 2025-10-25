import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <>
      <footer
        className="footer"
        style={{ backgroundImage: "url(images/background/footer.jpg)" }}
      >
        <div className="footer-top">
          <div className="container">
            <div className="row">
              <div className="col-xl-3 col-lg-3 col-md-6">
                <div className="widget widget_info">
                  <div className="footer-logo">
                    <a href="/">
                      <img src="images/logo.png" alt="" />
                    </a>
                  </div>
                  <div className="ft-contact">
                    <p>
                      Trang web chăm sóc sức khỏe cho mẹ bầu và thai nhi
                    </p>
                    <div className="contact-bx">
                      <div className="icon">
                        <i className="fas fa-phone-alt"></i>
                      </div>
                      <div className="contact-number">
                        <span>Thông tin liên lạc</span>
                        <h4 className="number">+01 123 456 7890</h4>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-xl-3 col-lg-3 col-6">
                <div className="widget footer_widget ml-50">
                  <h2 className="footer-title">Thông tin</h2>
                  <ul>
                    <li>
                      <Link to="/policy">
                        <span>Chính sách quyền riêng tư</span>
                      </Link>
                    </li>

                    <li>
                      <Link to="/term">
                        <span>Điều khoản sử dụng</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/editorial">
                        <span>Chính sách biên tập</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/qa">
                        <span>Câu hỏi thường gặp</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/standard">
                        <span>Tiêu chuẩn cộng đồng</span>
                      </Link>
                    </li>
                    
                  </ul>
                </div>
              </div>
              <div className="col-xl-3 col-lg-3 col-6">
                <div className="widget footer_widget">
                  <h2 className="footer-title">Mục nổi bật</h2>
                  <ul>
                    <li>
                      <Link to="/services">
                        <span>Kiểm tra sức khỏe</span>
                      </Link>
                    </li>
                    <li>
                      <a href="service-detail.html">
                        <span>Cardiac Clinic</span>
                      </a>
                    </li>
                    <li>
                      <a href="service-detail.html">
                        <span>Massege Therapy</span>
                      </a>
                    </li>
                    <li>
                      <a href="service-detail.html">
                        <span>Cardiology</span>
                      </a>
                    </li>
                    <li>
                      <a href="service-detail.html">
                        <span>Precise Diagnosis</span>
                      </a>
                    </li>
                    <li>
                      <a href="service-detail.html">
                        <span>Abmbulance Services</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-xl-3 col-lg-3 col-md-6">
                <div className="widget widget_form">
                  <h3 className="footer-title">Đăng kí</h3>
                  <form
                    className="subscribe-form subscription-form mb-30"
                    action="https://meditro.themetrades.com/html/demo/script/mailchamp.php"
                    method="post"
                  >
                    <div className="ajax-message"></div>
                    <div className="input-group">
                      <input
                        name="email"
                        required="required"
                        className="form-control"
                        placeholder="Địa chỉ Email"
                        type="email"
                      />
                    </div>
                    <button
                      name="submit"
                      value="Submit"
                      type="submit"
                      className="btn btn-secondary shadow w-100"
                    >
                      Đăng kí ngay
                    </button>
                  </form>
                  <div className="footer-social-link">
                    <ul>
                      <li>
                        <a target="_blank" href="https://www.facebook.com/">
                          <img src="images/social/facebook.png" alt="" />
                        </a>
                      </li>
                      <li>
                        <a target="_blank" href="https://twitter.com/">
                          <img src="images/social/twitter.png" alt="" />
                        </a>
                      </li>
                      <li>
                        <a target="_blank" href="https://www.instagram.com/">
                          <img src="images/social/instagram.png" alt="" />
                        </a>
                      </li>
                      <li>
                        <a target="_blank" href="https://www.linkedin.com/">
                          <img src="images/social/linkedin.png" alt="" />
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="footer-bottom">
            <div className="row">
              <div className="col-12 text-center">
                <p className="copyright-text">
                  Copyright © 2022 Design & Developed by{" "}
                  <a
                    href="https://themeforest.net/user/themetrades"
                    target="_blank"
                    className="text-secondary"
                  >
                    ThemeTrades
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        <img
          className="pt-img1 animate-wave"
          src="images/shap/wave-blue.png"
          alt=""
        />
        <img
          className="pt-img2 animate1"
          src="images/shap/circle-dots.png"
          alt=""
        />
        <img
          className="pt-img3 animate-rotate"
          src="images/shap/plus-blue.png"
          alt=""
        />
        <img
          className="pt-img4 animate-wave"
          src="images/shap/wave-blue.png"
          alt=""
        />
      </footer>
    </>
  );
};
