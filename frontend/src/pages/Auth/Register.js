import JustValidate from "just-validate";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaBaby, FaFemale, FaUserFriends } from "react-icons/fa";
import { GiBabyBottle } from "react-icons/gi";
import { confetti } from "@tsparticles/confetti";
import { format } from "date-fns";
import api from "../../libs/api";

export const RegisterPage = () => {

  const navigate = useNavigate();
  const [userType, setUserType] = useState("pregnant");
  const [formStep, setFormStep] = useState(1); // 1 = đăng ký, 2 = bổ sung, 3 = nguồn biết đến
  const [infoUser, setInfoUser] = useState({});

  useEffect(() => {
    const validator = new JustValidate("#registerForm");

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
      .addField('#confirm-password', [
        {
          rule: 'required',
          errorMessage: 'Vui lòng xác nhận mật khẩu!',
        },
        {
          validator: (value, fields) => {
            if (
              fields['#password'] &&
              fields['#password'].elem
            ) {
              const repeatPasswordValue =
                fields['#password'].elem.value;

              return value === repeatPasswordValue;
            }

            return true;
          },
          errorMessage: 'Mật khẩu không trùng lặp',
        },
      ])
      .addField('#agree', [
        {
          rule: 'required',
          errorMessage: 'Bạn phải đồng ý với điều khoản và dịch vụ!',
        },
      ])
      .onSuccess((event) => {
        event.preventDefault();

        const dataFinal = {
          Email: event.target.Email.value,
          Username: event.target.Username.value,
          Password: event.target.Password.value
        };

        fetch(`${process.env.REACT_APP_API_URL}/users/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(dataFinal)
        })
          .then(res => res.json())
          .then((data) => {
            if (data.code === "error") {
              alert(data.message);
              return;
            }

            return fetch(`${process.env.REACT_APP_API_URL}/users/login`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                Email: dataFinal.Email,
                Password: dataFinal.Password
              }),
              credentials: "include" // Giữ cookie
            })
              .then(res => res.json())
              .then((data) => {

                if (data.code === "error") {
                  alert(data.message);
                }

                else if (data.code === "success") {
                  fetch(`${process.env.REACT_APP_API_URL}/auth/check`, {
                    credentials: "include" // Gửi kèm token
                  })
                    .then(res => res.json())
                    .then(data => {
                      if (data.code === "success") {
                        setInfoUser(data.infoUser);
                      }
                    })
                  setFormStep(2);
                }
              })
          })
      });

    return () => {
      validator.destroy();
    };

  }, []);

  const handleFormStep2 = (e) => {
    e.preventDefault();
    setFormStep(3);
  }

  const handleFormStep3 = async (e) => {
    e.preventDefault();

    if (userType === "pregnant") {
      const dataDate = {
        UserID: infoUser?.UserID,
        PregnancyStartDate: format(e.target.PregnantStart.value, "yyyy-MM-dd"),
        DueDate: "",
        CurrentStage: `Tuần thứ ${e.target.PregnancyWeek.value}`,
      }

      try {
        await fetch(`${process.env.REACT_APP_API_URL}/profile/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dataDate),
        });

      } catch (error) {
        console.error("Lỗi khi gửi dữ liệu:", error);
        alert("Không thể lưu thông tin thai kỳ!");
      }
    } else if (userType === "hasChild") {
      const finalData = {
        FullName: e.target.ChildName.value,
        Gender: e.target.ChildGender.value,
        BirthDate: e.target.ChildBirth.value,
        UserID: infoUser?.UserID
      }

      await api.post("/baby", finalData);
    }

    setFormStep(4);
  };

  const handleFormStep4 = (e) => {
    e.preventDefault();
    navigate("/")
  };

  useEffect(() => {
    if (formStep === 4) {
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.6 },
        colors: ["#ff7b00", "#ffd700", "#00c3ff", "#ff4b5c"],
      });
    }
  }, [formStep]);

  return (
    <>
      <div className="section-area account-wraper2">
        <div className="container">
          {formStep === 1 && (
            <div className="row justify-content-center">
              <div className="col-xl-5 col-lg-6 col-md-8">
                <div className="appointment-form form-wraper" style={{ overflow: "hidden" }}>
                  <div className="logo">
                    <a href="/"><img src="images/logo.png" alt="" /></a>
                  </div>
                  <div className="tab-content" id="myTabContent">

                    <div className="tab-pane fade show active" id="formLogin" role="tabpanel" aria-labelledby="formLogin">
                      <form id="registerForm" autoComplete="off">
                        <div className="form-group">
                          <input type="text" className="form-control" placeholder="Email" name="Email" id="email" autoComplete="username" />
                        </div>
                        <div className="form-group">
                          <input type="text" className="form-control" placeholder="Username" name="Username" id="username" autoComplete="off" />
                        </div>
                        <div className="form-group">
                          <input type="password" className="form-control" placeholder="Password" name="Password" id="password" autoComplete="new-password" />
                        </div>
                        <div className="form-group">
                          <input type="password" className="form-control" placeholder="Confirm Password" name="Confirm-password" id="confirm-password" autoComplete="new-password" />
                        </div>
                        <div className="form-group form-check text-start">
                          <input type="checkbox" className="form-check-input" id="agree" name="agree" />
                          <label className="form-check-label" htmlFor="agree">
                            Tôi đồng ý với <a href="/term" target="_blank" rel="noopener noreferrer">Điều khoản sử dụng</a>
                          </label>
                        </div>
                        <div className="form-group">
                          <button type="submit" className="btn btn-lg btn-secondary w-100 radius-xl">Đăng ký</button>
                        </div>
                        <div className="text-center mt-30">
                          <p className="mt-0">Đã có tài khoản?<a href="/login" data-toggle="tab" style={{ marginLeft: "10px" }}>Đăng nhập ngay</a></p>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {formStep === 2 && (
            <form onSubmit={handleFormStep2}>
              <h3 className="text-center mb-4 text-primary fw-bold">Thông tin bổ sung</h3>
              <p className="text-muted text-center mb-4">
                Giúp chúng tôi hiểu rõ hơn để mang đến trải nghiệm phù hợp nhất cho bạn.
              </p>

              {/* --- Nhóm lựa chọn --- */}
              <div className="form-group mb-4">
                <label className="form-label fw-semibold mb-3 fs-5">Bạn là ai?</label>

                <div className="row">
                  {/* Mẹ đang mang thai */}
                  <div
                    className={`card p-3 col-3 text-center border ${userType === "pregnant" ? "border-primary shadow-sm" : ""
                      }`}
                    style={{ cursor: "pointer", marginBottom: "0" }}
                    onClick={() => setUserType("pregnant")}
                  >
                    <input
                      type="radio"
                      name="UserType"
                      id="pregnant"
                      value="pregnant"
                      checked={userType === "pregnant"}
                      onChange={(e) => setUserType(e.target.value)}
                      hidden
                    />
                    <FaFemale size={28} className="text-info mb-2" />
                    <label htmlFor="pregnant" className="fw-semibold text-dark">Đang mang thai</label>
                  </div>

                  {/* Mẹ có con nhỏ */}
                  <div
                    className={`card p-3 col-3 text-center border ${userType === "hasChild" ? "border-primary shadow-sm" : ""
                      }`}
                    style={{ cursor: "pointer", marginBottom: "0" }}
                    onClick={() => setUserType("hasChild")}
                  >
                    <input
                      type="radio"
                      name="UserType"
                      id="hasChild"
                      value="hasChild"
                      checked={userType === "hasChild"}
                      onChange={(e) => setUserType(e.target.value)}
                      hidden
                    />
                    <GiBabyBottle size={28} className="text-info mb-2" />
                    <label htmlFor="hasChild" className="fw-semibold text-dark">Đang có con nhỏ</label>
                  </div>

                  {/* Người sắp mang thai hoặc có con */}
                  <div
                    className={`card p-3 col-3 text-center border ${userType === "soonPregnant" ? "border-primary shadow-sm" : ""
                      }`}
                    style={{ cursor: "pointer", marginBottom: "0" }}
                    onClick={() => setUserType("soonPregnant")}
                  >
                    <input
                      type="radio"
                      name="UserType"
                      id="soonPregnant"
                      value="soonPregnant"
                      checked={userType === "soonPregnant"}
                      onChange={(e) => setUserType(e.target.value)}
                      hidden
                    />
                    <FaBaby size={28} className="text-info mb-2" />
                    <label htmlFor="soonPregnant" className="fw-semibold text-dark">Dự định mang thai</label>
                  </div>

                  {/* Người thân */}
                  <div
                    className={`card p-3 col-3 text-center border ${userType === "relative" ? "border-primary shadow-sm" : ""
                      }`}
                    style={{ cursor: "pointer", marginBottom: "0" }}
                    onClick={() => setUserType("relative")}
                  >
                    <input
                      type="radio"
                      name="UserType"
                      id="relative"
                      value="relative"
                      checked={userType === "relative"}
                      onChange={(e) => setUserType(e.target.value)}
                      hidden
                    />
                    <FaUserFriends size={28} className="text-info mb-2" />
                    <label htmlFor="relative" className="fw-semibold text-dark">Người thân</label>
                  </div>

                </div>
              </div>

              {/* --- Nút hành động --- */}
              <div className="d-flex justify-content-between mt-3">
                <button type="button" className="btn btn-outline-secondary px-4" onClick={() => navigate("/")}>
                  Bỏ qua
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Tiếp tục
                </button>
              </div>
            </form>
          )}

          {formStep === 3 && (
            <form onSubmit={handleFormStep3}>
              <h3 className="text-center mb-4 text-primary fw-bold">Thông tin bổ sung</h3>
              <p className="text-muted text-center mb-4">
                Giúp chúng tôi hiểu rõ hơn để mang đến trải nghiệm phù hợp nhất cho bạn.
              </p>

              {/* Hiển thị thêm ô nhập tương ứng với loại người dùng */}
              {userType === "pregnant" && (
                <div className="form-group">
                  <label htmlFor="PregnantStart" className="form-label fw-semibold">
                    Ngày bắt đầu mang thai
                  </label>
                  <input
                    type="date"
                    name="PregnantStart"
                    id="PregnantStart"
                    className="form-control mb-3"
                    required
                  />

                  <label htmlFor="PregnancyWeek" className="form-label fw-semibold">
                    Hiện bạn đang mang thai tuần thứ bao nhiêu?
                  </label>
                  <input
                    type="number"
                    name="PregnancyWeek"
                    id="PregnancyWeek"
                    className="form-control mb-3"
                    min="1"
                    max="40"
                    placeholder="Nhập số tuần thai"
                    required
                  />

                  <label htmlFor="BabyGender" className="form-label fw-semibold">
                    Giới tính thai nhi (nếu biết)
                  </label>
                  <select
                    name="BabyGender"
                    id="BabyGender"
                    className="form-select mb-3"
                    defaultValue=""
                  >
                    <option value="" disabled>Chưa biết</option>
                    <option value="boy">Bé trai</option>
                    <option value="girl">Bé gái</option>
                  </select>

                  <label htmlFor="FirstPregnancy" className="form-label fw-semibold">
                    Đây có phải là lần mang thai đầu tiên của bạn không?
                  </label>
                  <select
                    name="FirstPregnancy"
                    id="FirstPregnancy"
                    className="form-select"
                    defaultValue="yes"
                  >
                    <option value="yes">Có</option>
                    <option value="no">Không</option>
                  </select>
                </div>
              )}

              {userType === "hasChild" && (
                <div className="form-group">
                  {/* Câu hỏi 1: Tên của con */}
                  <label htmlFor="ChildName" className="form-label fw-semibold">
                    Tên của con
                  </label>
                  <input
                    type="text"
                    name="ChildName"
                    id="ChildName"
                    className="form-control mb-3"
                    placeholder="Nhập tên của con"
                    required
                  />

                  {/* Câu hỏi 2: Ngày sinh của con */}
                  <label htmlFor="ChildBirth" className="form-label fw-semibold">
                    Ngày sinh của con
                  </label>
                  <input
                    type="date"
                    name="ChildBirth"
                    id="ChildBirth"
                    className="form-control mb-3"
                    required
                  />

                  {/* Câu hỏi 3: Giới tính của con */}
                  <label htmlFor="ChildGender" className="form-label fw-semibold">
                    Giới tính của con
                  </label>
                  <select
                    name="ChildGender"
                    id="ChildGender"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="Nam">Bé trai</option>
                    <option value="Nữ">Bé gái</option>
                  </select>

                  {/* Câu hỏi 4: Số lượng con */}
                  <label htmlFor="ChildCount" className="form-label fw-semibold">
                    Đây là bé thứ mấy của bạn?
                  </label>
                  <input
                    type="number"
                    name="ChildCount"
                    id="ChildCount"
                    min="1"
                    max="10"
                    className="form-control mb-3"
                    placeholder="VD : Đây là bé thứ 2"
                    required
                  />
                </div>
              )}

              {userType === "soonPregnant" && (
                <div className="form-group">
                  {/* 1. Tình trạng hôn nhân */}
                  <label htmlFor="MaritalStatus" className="form-label fw-semibold">
                    Bạn đã kết hôn hoặc đang có kế hoạch lập gia đình chưa?
                  </label>
                  <select
                    name="MaritalStatus"
                    id="MaritalStatus"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn tình trạng</option>
                    <option value="married">Đã kết hôn</option>
                    <option value="engaged">Sắp kết hôn</option>
                    <option value="single">Chưa kết hôn</option>
                  </select>

                  {/* 2. Dự định mang thai trong bao lâu nữa */}
                  <label htmlFor="PregnancyTimeline" className="form-label fw-semibold">
                    Bạn dự định mang thai trong bao lâu nữa?
                  </label>
                  <select
                    name="PregnancyTimeline"
                    id="PregnancyTimeline"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn thời gian</option>
                    <option value="3months">Trong 3 tháng tới</option>
                    <option value="6months">Trong 6 tháng tới</option>
                    <option value="1year">Trong 1 năm tới</option>
                    <option value="later">Chưa xác định</option>
                  </select>

                  {/* 3. Khám hoặc tư vấn tiền sản */}
                  <label htmlFor="PrenatalConsult" className="form-label fw-semibold">
                    Bạn đã đi khám hoặc tư vấn tiền sản chưa?
                  </label>
                  <select
                    name="PrenatalConsult"
                    id="PrenatalConsult"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn câu trả lời</option>
                    <option value="yes">Rồi</option>
                    <option value="no">Chưa</option>
                  </select>

                  {/* 4. Biện pháp hỗ trợ sinh sản */}
                  <label htmlFor="FertilitySupport" className="form-label fw-semibold">
                    Bạn có đang dùng biện pháp hỗ trợ sinh sản hoặc theo dõi chu kỳ không?
                  </label>
                  <select
                    name="FertilitySupport"
                    id="FertilitySupport"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn câu trả lời</option>
                    <option value="yes">Có</option>
                    <option value="no">Không</option>
                  </select>

                  {/* 5. Chủ đề muốn tìm hiểu */}
                  <label htmlFor="LearningTopic" className="form-label fw-semibold">
                    Bạn muốn tìm hiểu thêm về chủ đề nào trước khi mang thai?
                  </label>
                  <select
                    name="LearningTopic"
                    id="LearningTopic"
                    className="form-select"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn chủ đề</option>
                    <option value="nutrition">Dinh dưỡng</option>
                    <option value="psychology">Tâm lý</option>
                    <option value="health">Sức khoẻ</option>
                    <option value="vaccine">Tiêm chủng</option>
                  </select>
                </div>
              )}

              {userType === "relative" && (
                <div className="form-group">
                  <label htmlFor="RelationToParent" className="form-label fw-semibold">
                    Bạn là ai đối với người mang thai hoặc nuôi con?
                  </label>
                  <select
                    name="RelationToParent"
                    id="RelationToParent"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn mối quan hệ</option>
                    <option value="husband">Chồng</option>
                    <option value="grandmother">Bà</option>
                    <option value="sister">Chị/em gái</option>
                    <option value="friend">Bạn bè</option>
                    <option value="other">Khác</option>
                  </select>

                  <label htmlFor="SupportLevel" className="form-label fw-semibold">
                    Bạn có đang trực tiếp chăm sóc hoặc hỗ trợ họ không?
                  </label>
                  <select
                    name="SupportLevel"
                    id="SupportLevel"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn câu trả lời</option>
                    <option value="yes">Có</option>
                    <option value="sometimes">Thỉnh thoảng</option>
                    <option value="no">Không</option>
                  </select>

                  <label htmlFor="MainConcern" className="form-label fw-semibold">
                    Điều bạn quan tâm nhất khi họ mang thai hoặc nuôi con là gì?
                  </label>
                  <select
                    name="MainConcern"
                    id="MainConcern"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn mối quan tâm</option>
                    <option value="health">Sức khỏe của mẹ/bé</option>
                    <option value="nutrition">Dinh dưỡng</option>
                    <option value="mental">Tâm lý và cảm xúc</option>
                    <option value="financial">Tài chính và chi tiêu</option>
                    <option value="education">Giáo dục và nuôi dạy con</option>
                  </select>

                  <label htmlFor="relativeDifficulty" className="form-label fw-semibold">
                    Bạn cảm thấy khó khăn nhất ở điều gì khi hỗ trợ họ?
                  </label>
                  <select
                    name="relativeDifficulty"
                    id="relativeDifficulty"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn câu trả lời</option>
                    <option value="understand">Khó hiểu tâm lý / cảm xúc của họ</option>
                    <option value="knowledge">Thiếu kiến thức chăm sóc mẹ và bé</option>
                    <option value="time">Không có nhiều thời gian</option>
                    <option value="communication">Khó giao tiếp / chia sẻ</option>
                    <option value="other">Khác</option>
                  </select>

                  <label htmlFor="WantAdvice" className="form-label fw-semibold">
                    Bạn có muốn nhận thông tin tư vấn hoặc hướng dẫn để hỗ trợ họ không?
                  </label>
                  <select
                    name="WantAdvice"
                    id="WantAdvice"
                    className="form-select mb-3"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Chọn câu trả lời</option>
                    <option value="yes">Có, tôi muốn học thêm</option>
                    <option value="no">Không cần</option>
                  </select>

                </div>
              )}

              <div className="d-flex justify-content-between mt-4">
                <button type="button" className="btn btn-outline-secondary px-4" onClick={() => setFormStep(2)}>
                  Quay lại
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Tiếp tục
                </button>
              </div>
            </form>
          )}

          {formStep === 4 && (
            <form onSubmit={handleFormStep4} className="text-center py-5 px-4">
              <h2
                className="fw-bold mb-3"
                style={{
                  color: "#ff7b00",
                  fontSize: "2rem",
                }}
              >
                🎉 Hoàn tất khảo sát!
              </h2>

              <p
                className="mb-4"
                style={{
                  color: "#444",
                  fontSize: "1.1rem",
                  fontFamily: "'Open Sans', sans-serif",
                  maxWidth: "500px",
                  margin: "0 auto",
                  lineHeight: "1.6",
                }}
              >
                Cảm ơn bạn đã dành thời gian chia sẻ thông tin.
                Chúng tôi hy vọng bạn sẽ có những trải nghiệm tuyệt vời
                khi đồng hành cùng trang web của chúng tôi
              </p>

              <div className="d-flex justify-content-center mt-4">
                <button
                  type="submit"
                  className="btn px-5 py-2 fw-semibold"
                  style={{
                    background: "linear-gradient(90deg, #ff7b00, #ff4b5c)",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "1.1rem",
                    color: "#fff",
                    boxShadow: "0 4px 10px rgba(255, 75, 92, 0.4)",
                    transition: "transform 0.2s ease",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                  onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  Hoàn tất
                </button>
              </div>
            </form>

          )}

        </div >
      </div >
    </>
  )
}