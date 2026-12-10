import "./styles/TechStackNew.css";

interface TechItem {
  name: string;
  icon: string;
  url: string;
}

const techStack: TechItem[][] = [
  [
    { name: "C", icon: "/icons/c.svg", url: "https://en.cppreference.com/w/c" },
    { name: "C++", icon: "/icons/cplusplus.svg", url: "https://isocpp.org" },
    { name: "Java", icon: "/icons/java.svg", url: "https://openjdk.org" },
    { name: "Python", icon: "/icons/python.svg", url: "https://www.python.org" },
    { name: "HTML", icon: "/icons/html5.svg", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
    { name: "CSS", icon: "/icons/css3.svg", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
    { name: "JavaScript", icon: "/icons/javascript.svg", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
    { name: "TypeScript", icon: "/icons/typescript.svg", url: "https://www.typescriptlang.org" },
  ],
  [
    { name: "Spring Boot", icon: "/icons/spring.svg", url: "https://spring.io/projects/spring-boot" },
    { name: "Maven", icon: "/icons/maven.svg", url: "https://maven.apache.org" },
    { name: "Flask", icon: "/icons/flask.svg", url: "https://flask.palletsprojects.com" },
    { name: "FastAPI", icon: "/icons/fastapi.svg", url: "https://fastapi.tiangolo.com" },
    { name: "React", icon: "/icons/react.svg", url: "https://react.dev" },
    { name: "Vue 3", icon: "/icons/vuejs.svg", url: "https://vuejs.org" },
  ],
  [
    { name: "Next.js", icon: "/icons/nextjs.svg", url: "https://nextjs.org" },
    { name: "MySQL", icon: "/icons/mysql.svg", url: "https://mysql.com" },
    { name: "PostgreSQL", icon: "/icons/postgresql.svg", url: "https://postgresql.org" },
    { name: "Redis", icon: "/icons/redis.svg", url: "https://redis.io" },
  ],
  [
    { name: "RocketMQ", icon: "/icons/apacherocketmq.svg", url: "https://rocketmq.apache.org" },
    { name: "Docker", icon: "/icons/docker.svg", url: "https://www.docker.com" },
    { name: "Git", icon: "/icons/git.svg", url: "https://git-scm.com" },
    { name: "CI/CD", icon: "/icons/githubactions.svg", url: "https://github.com/features/actions" },
  ],
  [
    { name: "LangChain", icon: "/icons/langchain.svg", url: "https://www.langchain.com" },
    { name: "Scrapy", icon: "/icons/scrapy.svg", url: "https://scrapy.org" },
  ],
];

const TechStackNew = () => {
  return (
    <div className="techstack-new" id="tech-stack">
      <div className="techstack-background">
        <video autoPlay loop muted playsInline>
          <source src="/video/video.webm" type="video/webm" />
        </video>
        <div className="techstack-background-overlay"></div>
      </div>
      <div className="techstack-content">
        <h2>Tech Stack</h2>
        
        <div className="techstack-pyramid">
          {techStack.map((row, rowIndex) => (
            <div key={rowIndex} className="techstack-row">
              {row.map((tech, techIndex) => (
                <a
                  key={techIndex}
                  href={tech.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="techstack-item"
                  title={tech.name}
                  data-cursor="disable"
                  onClick={(event) => event.currentTarget.blur()}
                >
                  <img src={tech.icon} alt={tech.name} loading="lazy" decoding="async" />
                  <span>{tech.name}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechStackNew;
