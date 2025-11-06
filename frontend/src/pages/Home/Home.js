import { useEffect, useState } from "react"
import { useAuth } from "../../hooks/useAuth"
import api from "../../libs/api"
import { CategoryPage } from "../Category/Category"
import { FetalKick } from "../Service/FetalKick"
import { Banner } from "./Banner"
import { PregnancySlider } from "./PregnancySlider"

export const HomePage = () => {
  const { infoUser } = useAuth();
  const [currentWeek, setCurrentWeek] = useState(1);

  const fetchLatestProfile = async () => {
    try {
      const res = await api.get(`/profile/latest/${infoUser?.UserID}`);
      const startDate = new Date(res[0].PregnancyStartDate);
      const today = new Date();

      const diffMs = today - startDate; // hiệu số mili-giây
      const diffWeeks = diffMs / (1000 * 60 * 60 * 24 * 7);

      setCurrentWeek(Math.floor(diffWeeks));

    } catch (error) {
      alert("Không thể tải lịch sử tiêm!");
    }
  };

  useEffect(() => {
    if (infoUser?.UserID) {
      fetchLatestProfile();
    }
  }, [infoUser]);

  return (
    <>
      <Banner />
      <PregnancySlider propWeek={currentWeek} />
      <FetalKick />
      <div style={{ backgroundColor: "#F2FCF8", padding: "50px 0" }}>
        <CategoryPage />
      </div>

    </>
  )
}