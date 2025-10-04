import JustValidate from "just-validate";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export const LoginPage = () => {

  const navigate = useNavigate();

    useEffect(() => {
    const validator = new JustValidate("#loginForm");

    validator
      .addField('#username', [
        {
          rule: 'required',
          errorMessage: 'Vui lòng nhập Username của bạn!',
        },
        {
          rule: 'minLength',
          value: 3,
          errorMessage: 'Username phải chứa ít nhất 3 ký tự!',
        },
        {
          rule: 'maxLength',
          value: 15,
          errorMessage: 'Username không vượt quá 15 ký tự!',
        },
      ])
      .addField('#password', [
        {
          rule: 'required',
          errorMessage: 'Vui lòng nhập mật khẩu!',
        },
        {
          validator: (value) => value.length >= 8,
          errorMessage: 'Mật khẩu phải chứa ít nhất 8 ký tự!',
        },
        // {
        //   validator: (value) => /[A-Z]/.test(value),
        //   errorMessage: 'Mật khẩu phải chứa ít nhất một chữ cái in hoa!',
        // },
        // {
        //   validator: (value) => /[a-z]/.test(value),
        //   errorMessage: 'Mật khẩu phải chứa ít nhất một chữ cái thường!',
        // },
        // {
        //   validator: (value) => /\d/.test(value),
        //   errorMessage: 'Mật khẩu phải chứa ít nhất một chữ số!',
        // },
        // {
        //   validator: (value) => /[@$!%*?&]/.test(value),
        //   errorMessage: 'Mật khẩu phải chứa ít nhất một ký tự đặc biệt!',
        // },
      ])
      .onSuccess((event) => {
        event.preventDefault();

        const dataFinal = {
          Username: event.target.Username.value,
          Password: event.target.Password.value
        };

        fetch(`${process.env.REACT_APP_API_URL}/users/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(dataFinal),
          credentials: "include" // Giữ cookie
        })
          .then(res => res.json())
          .then((data) => {
            console.log(data.code);
            
            if (data.code === "error") {
              alert(data.message);
            }

            if (data.code === "success") {
              navigate("/");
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
              <div className="appointment-form form-wraper" style={{overflow: "hidden"}}>
                <div className="logo">
                  <a href="/"><img src="images/logo.png" alt="" /></a>
                </div>
                <div className="tab-content" id="myTabContent">

                  <div className="tab-pane fade show active" id="formLogin" role="tabpanel" aria-labelledby="formLogin">
                    <form id="loginForm" action="">
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Username" name="Username" id="username" />
                      </div>
                      <div className="form-group">
                        <input type="password" className="form-control" placeholder="Password" name="Password" id="password" />
                      </div>
                      <div className="form-group">
                        <button type="submit" className="btn mb-30 btn-lg btn-primary w-100">login</button>
                        <a href="/forgot-password" data-toggle="tab">Forgot Password</a>
                      </div>
                      <div className="text-center mt-30">
                        <p className="mt-0">Dont have any account?</p>
                        <a className="btn btn-lg btn-secondary w-100" data-toggle="tab" href="/register">Register</a>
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