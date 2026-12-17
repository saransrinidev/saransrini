import { ThemeToggle } from "../theme-provider";

const thoughts = [
  { title: "Making room for the things that matter", text: "A good starting point for any design is deciding what deserves attention. Give the important things space, keep the language clear, and let the rest fall away." },
  { title: "Learning by building small things", text: "Small projects make room for experimentation. Choose one question, build something that helps you answer it, and carry what you learn into the next idea." },
  { title: "A simpler approach to the web", text: "Start with readable text, useful links, and a layout that works on every screen. Add complexity only when it makes the experience more useful." },
  { title: "A place to collect new ideas", text: "Keep a little space for unfinished thoughts. A sketch, a sentence, or a quick prototype can become the beginning of something worth sharing." },
];

export const metadata = {
  title: "Thoughts | Saransriniv",
  description: "Writing and notes from Saransriniv.",
};

export default function ThoughtsPage() {
  return (
    <div className="paper">
      <main className="column subpage" id="main">
        <div className="page-toolbar"><a className="text-link back-link" href="/">← Back to portfolio</a><ThemeToggle /></div>
        <header className="subpage-header">
          <p className="eyebrow">NOTES & IDEAS</p>
          <h1>Thoughts</h1>
          <p>A collection of notes on building, learning, and making things for the web.</p>
        </header>
        <section className="thought-list full-thought-list" aria-label="All thoughts">
          {thoughts.map((thought) => (
            <article className="thought full-thought" key={thought.title}>
              <h2>{thought.title}</h2>
              <p>{thought.text}</p>
            </article>
          ))}
        </section>
        <footer><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
      </main>
    </div>
  );
}
