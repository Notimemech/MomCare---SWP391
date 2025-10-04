export const RegisterPage = () => {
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
                    <form action="http://localhost:5000/api/user/register" method="POST">
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Name" name="name"/>
                      </div>
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Email" name="email"/>
                      </div>
                      <div className="form-group">
                        <input type="text" className="form-control" placeholder="Username" name="username"/>
                      </div>
                      <div className="form-group">
                        <input type="password" className="form-control" placeholder="Password" name="password"/>
                      </div>
                      <div class="form-group">
                        <button type="button" class="btn btn-lg btn-primary w-100 radius-xl">Register Now</button>
                      </div>
                      <div class="text-center mt-30">
                        <p class="mt-0">Already have an account?</p>
                        <a class="btn btn-lg btn-secondary w-100" data-toggle="tab" href="/login">Login</a>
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