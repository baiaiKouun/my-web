import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import "./styles/Work.css";

const projects = [
  {
    name: "PassKeeper",
    url: "https://github.com/baiaiKouun/PassKeeper",
    description: "A simple, elegant password manager that stores your passwords and card details on your device.",
    stack: ["Electron", "React", "TypeScript"],
  },
];

const Work = () => (
  <section className="work-section section-container" id="work" aria-labelledby="work-heading">
    <h2 id="work-heading">My <span>Work</span></h2>
    <div className="work-grid">
      {projects.map((project) => (
        <a
          key={project.url}
          className="work-project"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="disable"
        >
          <div className="work-info">
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <ul>
              {project.stack.map((tech) => <li key={tech}>{tech}</li>)}
            </ul>
          </div>
          <span className="work-link">
            <FiGithub aria-hidden="true" /> View on GitHub <FiArrowUpRight aria-hidden="true" />
          </span>
        </a>
      ))}
      <div className="work-placeholder">Under Construction</div>
    </div>
  </section>
);

export default Work;
