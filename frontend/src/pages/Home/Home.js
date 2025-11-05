import { CategoryPage } from "../Category/Category"
import { FetalKick } from "../Service/FetalKick"
import { Banner } from "./Banner"
import { PregnancySlider } from "./PregnancySlider"

export const HomePage = () => {
  return (
    <>
      <Banner />
      <PregnancySlider />
      <FetalKick />
      <div style={{ backgroundColor: "#F2FCF8", padding: "50px 0" }}>
        <CategoryPage />
      </div>

    </>
  )
}