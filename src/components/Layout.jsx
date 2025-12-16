import React from "react";
import Danger from "./Danger"; // Import Danger component
import Header from "./Home/Header";
import Footer from "./Home/Footer";
const Layout = ({ children }) => {
  return (
    <>
      <div>
        <Header />
        <div className="pt-20">
        {children}
        </div>
        <Footer />
        {/* <Cognito /> */}
      </div>
    </>
  );
};

export default Layout;
