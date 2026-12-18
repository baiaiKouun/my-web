import { useEffect } from "react";
import Cursor from "./Cursor";
import Landing from "./Landing";
import Navbar from "./Navbar";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import TechStackNew from "./TechStackNew";
import setSplitText from "./utils/splitText";

const MainContainer = () => {
  useEffect(setSplitText, []);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <div className="container-main">
        <Landing />
        <WhatIDo />
        <Work />
        <TechStackNew />
      </div>
    </div>
  );
};

export default MainContainer;
