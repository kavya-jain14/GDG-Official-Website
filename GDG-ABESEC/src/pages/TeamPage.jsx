import React from "react";
import Team from "../components/Team";
import Footer from "../components/Footer";
import CursorTrail from "../components/ui/CursorTrail";

const TeamPage = () => {
  return (
    <div className="min-h-screen bg-black text-white">
                      <CursorTrail />
      <Team />
        <Footer />

    </div>
  );
};

export default TeamPage;
