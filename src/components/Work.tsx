import "./styles/Work.css";

const Work = () => {
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex work-flex-single">
          <div className="work-box work-box-placeholder">
            <div className="work-info">
              <div className="work-title">
                <h3>01</h3>
                <div>
                  <h4>Under Construction</h4>
                  <p>Coming soon</p>
                </div>
              </div>
              <h4>What's next</h4>
              <p>
                New projects are being built and documented right now. Case
                studies, stack details, and live demos will be published here as
                they ship.
              </p>
            </div>
            <div className="work-image">
              <div className="work-placeholder">
                <span className="work-placeholder-dot" />
                <span>Under Construction</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Work;
