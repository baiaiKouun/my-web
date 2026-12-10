import "./styles/Landing.css";

const Landing = () => {
  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-background">
          <video autoPlay loop muted playsInline>
            <source src="/video/video.webm" type="video/webm" />
          </video>
          <div className="landing-background-overlay"></div>
        </div>
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! This is</h2>
            <h1>
              baiaiKouun
            </h1>
          </div>
          <div className="landing-info">
            <h3>To be An</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">AGENT & Full-Stack</div>
            </h2>
            <h2>
              <div className="landing-h2-info">Developer</div>
            </h2>
          </div>
        </div>
      </div>
    </>
  );
};

export default Landing;
