"use client";

import { useState } from "react";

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
    detail: "Firebase-powered messaging with online presence, Markdown support, message editing, and search. A responsive interface supports both desktop and mobile conversations.",
    url: "https://github.com/SaranSrini03/Whis-V2",
  },
];
const thoughts = [
  { title: "Making room for the things that matter", text: "A good starting point for any design is deciding what deserves attention. Give the important things space, keep the language clear, and let the rest fall away." },
  { title: "Learning by building small things", text: "Small projects make room for experimentation. Choose one question, build something that helps you answer it, and carry what you learn into the next idea." },
  { title: "A simpler approach to the web", text: "Start with readable text, useful links, and a layout that works on every screen. Add complexity only when it makes the experience more useful." },
  { title: "A place to collect new ideas", text: "Keep a little space for unfinished thoughts. A sketch, a sentence, or a quick prototype can become the beginning of something worth sharing." },
];

export default function Home() {

  const [allThoughts, setAllThoughts] = useState(false);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="paper">
        <main className="column" id="main">
          <header className="intro">
            <div className="portrait" role="img" aria-label="Saransriniv initials"><span>SS</span></div>
            <h1>Hey, I’m Saransriniv.<br />I’m an AI engineer<br />at <a href="https://gantec.ai" target="_blank" rel="noopener noreferrer">Gantec.ai</a>.</h1>
            <p className="bio">Welcome to my little corner of the internet. I’m working on my own <a href="#projects">projects</a>, exploring new ideas, and sharing my <a href="#thoughts">thoughts</a> along the way. This is where it all comes together.</p>
            <a className="text-link contact-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
          </header>

          <section className="projects-section" id="projects" aria-labelledby="projects-title">
            <div className="section-heading"><h2 id="projects-title">Projects</h2><a className="text-link" href="https://github.com/SaranSrini03?tab=repositories" target="_blank" rel="noopener noreferrer">See all</a></div>
            <div className="project-list" id="project-list">
              {projects.map((project) => (
                <details className="project-card" key={project.name}>
                  <summary><div className="project-heading"><h3>{project.name}</h3></div><p>{project.description}</p><span className="project-link">Project details <span className="expand-icon" aria-hidden="true">+</span></span></summary>
                  <div className="project-detail"><p>{project.detail}</p><p>{project.stack}</p><a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} on GitHub`}>View on GitHub</a></div>
                </details>
              ))}
            </div>
          </section>

          <section className="thoughts-section" id="thoughts" aria-labelledby="thoughts-title">
            <div className="section-heading"><h2 id="thoughts-title">Thoughts</h2><button type="button" aria-expanded={allThoughts} aria-controls="thought-list" onClick={() => setAllThoughts(!allThoughts)}>{allThoughts ? "Show less" : "See all"}</button></div>
            <div className="thought-list" id="thought-list">{thoughts.slice(0, allThoughts ? thoughts.length : 3).map((thought) => <details className="thought" key={thought.title}><summary><span>{thought.title}</span><span className="read-label">Read <span className="expand-icon" aria-hidden="true">+</span></span></summary><div className="thought-body"><span className="sample-label">Sample note</span><p>{thought.text}</p></div></details>)}</div>
          </section>

          <section className="contact-section" id="contact" aria-labelledby="contact-title"><h2 id="contact-title">Let’s say hello.</h2><p>Have an idea, a question, or something to share?</p><p className="contact-placeholder">Your email and social links will go here.</p></section>
          <footer><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
        </main>
      </div>
    </>
  );
}


