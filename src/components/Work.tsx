import { FiArrowUpRight, FiGithub, FiLock, FiCheck, FiEyeOff } from "react-icons/fi";
import "./styles/Work.css";

const Work = () => (
  <section className="work-section section-container" id="work" aria-labelledby="work-heading">
    <h2 id="work-heading">My <span>Work</span></h2>
    <a
      className="work-project"
      href="https://github.com/baiaiKouun/PassKeeper"
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="disable"
    >
      <div className="work-info">
        <div className="work-index">01 <span /> Windows desktop app</div>
        <h3>PassKeeper</h3>
        <p>An offline password manager for Windows. PassKeeper encrypts your passwords and stores them on your device.</p>
        <ul>
          <li>Electron</li>
          <li>React</li>
          <li>TypeScript</li>
        </ul>
        <span className="work-link">
          <FiGithub aria-hidden="true" /> View on GitHub <FiArrowUpRight aria-hidden="true" />
        </span>
      </div>
      <div className="work-art" aria-hidden="true">
        <div className="vault">
          <div className="vault-lock"><FiLock /></div>
          <strong>PassKeeper</strong>
          <div className="vault-field">
            <span>••••••••••••</span><FiEyeOff />
          </div>
          <div className="vault-status"><FiCheck /> Encrypted locally</div>
        </div>
      </div>
    </a>
  </section>
);

export default Work;
