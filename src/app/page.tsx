const projects = [
  { title: "Your next big idea", type: "Featured project", text: "A space for your strongest work. Add the challenge, your contribution, and what changed.", style: "violet", mark: "Build something great." },
  { title: "Made with intention", type: "Selected project", text: "Show the details that make your approach unique, from the first sketch to the final experience.", style: "lime", mark: "Less noise. More meaning." },
];

export default function Home() {
  return (
    <main>
      <nav className="nav shell" aria-label="Main navigation">
        <a href="#home" className="logo">Your Name<span>®</span></a>
        <div><a href="#work">Work</a><a href="#about">About</a><a href="#contact" className="nav-contact">Let’s talk</a></div>
      </nav>
      <section className="hero shell" id="home">
        <p className="eyebrow">A PORTFOLIO IN THE MAKING</p>
        <h1>Good ideas.<br />Thoughtful craft.<br /><span>Real impact.</span></h1>
        <div className="hero-bottom"><p>I’m <strong>Your Name</strong> — a creator who turns curiosity into considered digital experiences.</p><a className="button" href="#work">Explore my work</a></div>
        <div className="orbit" aria-hidden="true"><span>MAKE<br />IT MATTER.</span></div>
      </section>
      <section className="work shell" id="work">
        <div className="section-head"><h2>Selected work<span> / </span></h2><p>A few things worth sharing.</p></div>
        <div className="projects">{projects.map((project) => <article key={project.title}><div className={`project-art ${project.style}`}><span className="art-tag">PROJECT PREVIEW</span><p>{project.mark}</p><div className="art-shape" aria-hidden="true" /></div><div className="project-meta"><h3>{project.title}</h3><span>{project.type}</span></div><p className="project-description">{project.text}</p></article>)}</div>
      </section>
      <section className="about shell" id="about"><p className="eyebrow">A LITTLE ABOUT ME</p><div><h2>Curious by nature.<br />Creative by practice.</h2><p>This is where your story goes. Share what you do, what you care about, and the kind of problems you love solving.</p><p>Whether you’re building products, designing experiences, or exploring something new, make this space sound like you.</p><div className="tags"><span>Your specialty</span><span>Your tools</span><span>Your interests</span></div></div></section>
      <section className="contact shell" id="contact"><p className="eyebrow">HAVE SOMETHING IN MIND?</p><h2>Let’s make<br /><span>something count.</span></h2><p>Your contact details and social links will live here.</p></section>
      <footer className="shell"><a className="logo" href="#home">Your Name<span>®</span></a><p>Built with intention. Powered by Next.js.</p><a href="#home">Back to top</a></footer>
    </main>
  );
}
