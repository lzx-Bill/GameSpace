import Lottie from "lottie-react";
import loaderAnimation from "../lottie/loader.json";

export const LottieLoader = () => (
  <div className="flex items-center justify-center">
    <div className="w-32">
      <Lottie animationData={loaderAnimation} loop />
    </div>
  </div>
);
