import { CategoryPage } from "../Category/Category"
import { FetalKick } from "../Service/FetalKick"
import { PregnancySlider } from "./PregnancySlider"

export const HomePage = () => {
  return (
    <>
      <PregnancySlider />
      <FetalKick />
      <div style={{backgroundColor: "#F2FCF8", padding: "50px 0"}}>
        <CategoryPage />
      </div>

    </>
  )
}