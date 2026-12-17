import { ThemeToggle } from "../theme-provider";

const projects = [
  {
    name: "Work Near Me",
    stack: "Next.js · TypeScript · MongoDB",
    description: "Connecting local workers and employers through jobs, applications, and worker matching.",
    detail: "Separate worker and employer experiences with job posting, application management, and shared MongoDB data. Includes a prototype for simulated AI calling.",
    url: "https://github.com/SaranSrini03/Work_Near_Me",
  },
  {
    name: "Whyer",
    stack: "Next.js · TypeScript · MongoDB",
    description: "A text-first social app with posts, conversations, and a personalized feed.",
    detail: "Built with GitHub OAuth, follows, likes, comments, direct messages, and cursor-based feed pagination. Uses Next.js API routes and MongoDB with Mongoose.",
    url: "https://github.com/SaranSrini03/whyer",
  },
  {
    name: "Whis V2",
    stack: "Next.js · React · Firebase",
    description: "Real-time chat rooms with typing indicators, reactions, and image sharing.",
    detail: "Firebase-powered messaging with online presence, Markdown support, message editing, and search. A responsive interface supports desktop and mobile conversations.",
    url: "https://github.com/SaranSrini03/Whis-V2",
  },
];

export const metadata = {
  title: "Projects | Saransriniv",
  description: "Selected projects by Saransriniv, AI engineer at Gantec.ai.",
};

export default function ProjectsPage() {
  return (
    <div className="paper">
      <main className="column subpage" id="main">
        <div className="page-toolbar"><a className="text-link back-link" href="/">← Back to portfolio</a><ThemeToggle /></div>
        <header className="subpage-header">
          <p className="eyebrow">SELECTED WORK</p>
          <h1>Projects</h1>
          <p>Things I’ve built, from practical tools to social experiences.</p>
        </header>
        <section className="project-list full-project-list" aria-label="All featured projects">
          {projects.map((project) => (
            <article className="project-card full-project-card" key={project.name}>
              <div className="project-card-content">
                <h2>{project.name}</h2>
                <p>{project.description}</p>
                <p className="project-detail-text">{project.detail}</p>
                <span className="project-stack">{project.stack}</span>
                <a className="project-link github-link" href={project.url} target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
              </div>
            </article>
          ))}
        </section>
        <footer><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
      </main>
    </div>
  );
}
