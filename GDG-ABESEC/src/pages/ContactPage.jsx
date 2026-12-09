import React from "react";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import CursorTrail from "../components/ui/CursorTrail";

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-black text-white">
              <CursorTrail />
      <Contact />
        <Footer />

    </div>
  );
};
export default ContactPage;
