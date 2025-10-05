import JustValidate from "just-validate";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const EnterOTPPage = () => {
  const location = useLocation();
  const { email } = location.state || {};

  const navigate = useNavigate();

  useEffect(() => {
    const validator = new JustValidate("#enterOTPForm");

    validator
      .addField('#otp', [
        {
          rule: 'required',
          errorMessage: 'Vui lòng nhập OTP của bạn!',
        },
        {
          rule: 'maxLength',
          value: 5,
          errorMessage: 'Username không vượt quá 5 ký tự!',
        },
      ])
      .onSuccess((event) => {
        event.preventDefault();

        const Email = event.target.Email.value;
        const OTP = event.target.OTP.value;

        fetch(`${process.env.REACT_APP_API_URL}/users/password/otp`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ Email, OTP })
        })
          .then(res => res.json())
          .then((data) => {

            if (data.code === "error") {
              alert(data.message);
            }

            if (data.code === "success") {
              localStorage.setItem("canResetPassword", true);
              navigate("/reset-password", { state: { email: Email } });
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
                    <form id="enterOTPForm">
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Email" name="Email" id="email" defaultValue={email} disabled />
                      </div>
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="OTP" name="OTP" id="otp" />
                      </div>
                      <div className="form-group">
                        <button type="submit" className="btn btn-lg btn-secondary w-100 radius-xl">Submit</button>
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