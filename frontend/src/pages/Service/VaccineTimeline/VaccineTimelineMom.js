import React, { useState, useMemo } from "react";
import { Container, Row, Col, Card, Badge, Form } from "react-bootstrap";
import { FaExclamationCircle, FaClock, FaCheck } from "react-icons/fa";

export default function VaccineTimelineMom({ schedules, inputDate }) {
  // Fake Vaccine Data
  const [vaccines] = useState([
    {
      VaccineID: 1,
      VaccineName: "BCG",
      Pathogen: "Mycobacterium tuberculosis",
      Description: "Vaccine phòng bệnh lao cho trẻ sơ sinh.",
      Benefit: "Giúp ngăn ngừa các dạng lao nặng như lao màng não, lao xương.",
      Contraindication: "Không tiêm cho trẻ bị sốt cao hoặc đang mắc bệnh nhiễm trùng cấp.",
    },
    {
      VaccineID: 2,
      VaccineName: "Viêm gan B",
      Pathogen: "Hepatitis B virus (HBV)",
      Description: "Vaccine phòng ngừa virus viêm gan B gây tổn thương gan mạn tính.",
      Benefit: "Bảo vệ gan, ngăn ngừa xơ gan và ung thư gan.",
      Contraindication: "Không tiêm cho người dị ứng với thành phần của vaccine.",
    },
    {
      VaccineID: 3,
      VaccineName: "Bạch hầu - Ho gà - Uốn ván (DPT)",
      Pathogen: "Corynebacterium diphtheriae, Bordetella pertussis, Clostridium tetani",
      Description: "Vaccine phối hợp 3 trong 1 để phòng ngừa bệnh bạch hầu, ho gà và uốn ván.",
      Benefit: "Giúp cơ thể tạo miễn dịch lâu dài, giảm nguy cơ mắc bệnh truyền nhiễm nguy hiểm.",
      Contraindication: "Không dùng cho người đã có phản ứng dị ứng mạnh sau liều trước.",
    },
    {
      VaccineID: 4,
      VaccineName: "Bại liệt (OPV)",
      Pathogen: "Poliovirus type 1, 2, 3",
      Description: "Vaccine dạng uống giúp phòng bệnh bại liệt do virus Polio gây ra.",
      Benefit: "Ngăn ngừa liệt cơ và tổn thương hệ thần kinh do virus gây ra.",
      Contraindication: "Không dùng cho người suy giảm miễn dịch hoặc đang bị bệnh tiêu hóa nặng.",
    },
    {
      VaccineID: 5,
      VaccineName: "MMR (Sởi - Quai bị - Rubella)",
      Pathogen: "Measles virus, Mumps virus, Rubella virus",
      Description: "Vaccine phối hợp giúp phòng ngừa 3 bệnh: sởi, quai bị và rubella.",
      Benefit: "Bảo vệ trẻ khỏi các biến chứng nguy hiểm như viêm não, viêm tinh hoàn, dị tật thai nhi.",
      Contraindication: "Không tiêm cho phụ nữ đang mang thai hoặc người bị dị ứng nặng với gelatin.",
    },
  ]);

  // Fake Record Data
  const [records] = useState([
    {
      RecordID: 1,
      ScheduleID: 8,
      BabyID: 1,
      UserID: 1,
      Status: "Đã tiêm",
      InjectedDate: "08/10/2025"
    },
    // {
    //   RecordID: 2,
    //   ScheduleID: 1,
    //   BabyID: 1,
    //   UserID: 1,
    //   Status: "Đã tiêm",
    //   InjectedDate: "15/10/2025"
    // },
  ]);

  // Gộp thông tin vaccine
  let timeline = schedules.map((schedule) => {
    const vaccineInfo = vaccines.find((v) => v.VaccineID === schedule.VaccineID);
    return {
      ...schedule,
      ...vaccineInfo
    };
  });

  // Lấy thông tin những mũi tiêm mà user đã tiêm
  let injectedList = timeline.map((tl) => {
    const recordInfo = records.find((r) => r.ScheduleID === tl.ScheduleID);

    return {
      ...tl,
      ...recordInfo
    };
  });

  // Sắp xếp theo SuggestedDateDays (tăng dần)
  injectedList = injectedList.sort((a, b) => a.SuggestedDateDays - b.SuggestedDateDays);

  // Nhóm các mũi tiêm cùng tuần thai vào 1 nơi
  const groupedTimeline = useMemo(() => {
    const groups = {};

    injectedList.forEach((item) => {
      const week = item.AgeInWeeks;
      if (!groups[week]) {
        groups[week] = [];
      }
      groups[week].push(item);
    });

    // Chuyển object thành mảng
    return Object.entries(groups).map(([age, items]) => ({
      age,
      total: items.length,
      items,
    }));
  }, [timeline, injectedList]);

  // Hàm tính ngày tiêm
  const calculateDate = (daysToAdd) => {
    if (!inputDate) return null;
    const baseDate = new Date(inputDate);
    baseDate.setDate(baseDate.getDate() + daysToAdd);
    return baseDate.toLocaleDateString("vi-VN");
  };

  // Chuyển dd/mm/yyyy về chuẩn yyyy-mm-dd
  const parseDateDMY = (str) => {
    const [day, month, year] = str.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  // Hàm kiểm tra trạng thái (so sánh với ngày hiện tại)
  const getStatus = (suggestedDate) => {
    const today = new Date();

    suggestedDate = new Date(parseDateDMY(suggestedDate));

    if (!suggestedDate) return { label: "Chưa xác định", color: "secondary", icon: null };

    if (suggestedDate.setHours(0, 0, 0, 0) > today.setHours(0, 0, 0, 0)) {
      return { label: "Sắp tới", color: "info", icon: <FaClock className="me-1" /> };
      // return { label: "Đã tiêm", color: "success", icon: <FaCheck className="me-1" /> };
    } else {
      return { label: "Bỏ lỡ", color: "warning", icon: <FaExclamationCircle className="me-1" /> };
    }
  };

  return (
    <Container className="py-4">
      {groupedTimeline.map((group, index) => (
        <Row key={index} className="mb-4">
          {/* Cột trái */}
          <Col md={2} className="d-flex align-items-start">
            <h5 className="fw-bold">Tuần {group.age}</h5>
          </Col>

          {/* Cột phải */}
          <Col md={10}>
            <div className="d-flex align-items-center mb-2">
              <span className="timeline-dot"></span>
              <div className="timeline-line mx-2"></div>
              <small>
                Tổng: <b>{group.total}</b> mũi
              </small>
            </div>

            {group.items.map((v, i) => {
              const suggestedDate = calculateDate(v.SuggestedDateDays);
              const status = getStatus(suggestedDate);

              return (
                <Card
                  key={i}
                  className="mb-3 shadow-sm border-secondary"
                >
                  <Card.Body className="d-flex justify-content-between align-items-center">
                    <div>
                      <div className="d-flex align-items-center mb-2">
                        <Badge bg={v.Status === "Đã tiêm" ? "success" : status.color} className="me-2" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {v.Status === "Đã tiêm" ? (
                            <>
                              <FaCheck className="me-1" /> {v.Status}
                            </>
                          ) : (
                            <>
                              {status.icon}
                              {status.label}
                            </>
                          )}

                        </Badge>
                      </div>

                      <h6 className="fw-bold mb-1">{v.VaccineName}</h6>

                      <div className="mb-1">
                        <small className="text-muted">
                          Tác nhân : <strong>{v.Pathogen}</strong>
                        </small>
                      </div>

                      <div className="text-muted" style={{ fontSize: "0.9rem", display: "flex", alignItems: "center" }}>
                        Mũi : <strong>{v.DoseNumber}/{v.TotalDose}</strong>
                        <span className="mx-2 timeline-dot-small"></span>
                        Ngày đề xuất : {suggestedDate}
                        {v.Status === "Đã tiêm" && (
                          <>
                            <span className="mx-2 timeline-dot-small"></span>
                            Ngày tiêm thực tế : {v.InjectedDate}
                          </>
                        )}
                      </div>
                    </div>

                    {v.Status === "Đã tiêm" ? (
                      <Form.Check
                        type="switch"
                        id={`switch-${index}-${i}`}
                        label="Đã tiêm"
                        className="ms-3"
                        disabled
                        checked
                      />
                    ) : (
                      <>
                        {status.color === "info" || v.Status === "Đã tiêm" ? (
                          <Form.Check
                            type="switch"
                            id={`switch-${index}-${i}`}
                            label="Đã tiêm"
                            className="ms-3"
                            disabled
                          />
                        ) : (
                          <Form.Check
                            type="switch"
                            id={`switch-${index}-${i}`}
                            label="Đã tiêm"
                            className="ms-3"
                          />
                        )}
                      </>
                    )}
                  </Card.Body>
                </Card>
              );
            })}
          </Col>
        </Row>
      ))}
    </Container>
  );
}
