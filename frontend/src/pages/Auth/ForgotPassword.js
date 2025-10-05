import JustValidate from "just-validate";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export const ForgotPasswordPage = () => {

  const navigate = useNavigate();

  useEffect(() => {
    const validator = new JustValidate("#forgotPasswordForm");

    validator
      .addField('#email', [
        {
          rule: 'required',
          errorMessage: 'Vui lòng nhập email của bạn!',
        },
        {
          rule: 'email',
          errorMessage: 'Email không đúng định dạng!',
        },
      ])
      .onSuccess((event) => {
        event.preventDefault();

        const Email = event.target.Email.value;

        fetch(`${process.env.REACT_APP_API_URL}/users/password/forgot`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({Email})
        })
          .then(res => res.json())
          .then((data) => {
            
            if (data.code === "error") {
              alert(data.message);
            }

            if (data.code === "success") {
              localStorage.setItem("hasRequestedOTP", true);
              navigate("/enter-otp", { state: { email: Email } });
            }
          })
      });

  }, []);

  return (
    <>
      <div className="section-area account-wraper2">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-5 col-lg-6 col-md-8">
              <div className="appointment-form form-wraper" style={{ overflow: "hidden" }}>
                <div className="logo">
                  <a href="/"><img src="images/logo.png" alt="" /></a>
                </div>
                <div className="tab-content" id="myTabContent">

                  <div className="tab-pane fade show active" id="formLogin" role="tabpanel" aria-labelledby="formLogin">
                    <form id="forgotPasswordForm">
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Email" name="Email" id="email" />
                      </div>
                      <div className="form-group">
                        <button type="submit" className="btn btn-lg btn-secondary w-100 radius-xl">Send OTP</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}