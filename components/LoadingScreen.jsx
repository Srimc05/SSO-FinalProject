import React from "react";
import { Loader } from "../ui";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-white font-sans">
      <div className="w-16 h-16 bg-primary rounded-md flex items-center justify-center font-bold text-h2 text-white tracking-wide">
        JP
      </div>
      <Loader text="Verifying your session…" />
    </div>
  );
}

export default LoadingScreen;
