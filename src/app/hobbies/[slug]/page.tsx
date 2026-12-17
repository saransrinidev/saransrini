import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookOpen, Camera, Clapperboard, Pencil } from "lucide-react";
import { ThemeToggle } from "../../theme-provider";
import Link from "next/link";
import { GalleryCarousel } from "../gallery-carousel";
import { MovieGallery } from "../movie-gallery";

const hobbies = {
  books: {
    title: "Books",
    Icon: BookOpen,
    intro: "Reading is one of my favorite ways to slow down and find new ideas.",
    note: "This page is a place to collect favorite reads, memorable passages, and ideas I want to come back to.",
  },
  photography: {
    title: "Photography",
    Icon: Camera,
    intro: "I enjoy noticing the little details, interesting light, and stories in everyday moments.",
    note: "Over time, I’ll add selected photos and a few notes about the places and moments behind them.",
    gallery: [
      { src: "/hobbies/photography/train-journey.jpg", alt: "Passenger walking through a train carriage", caption: "A journey by train" },
      { src: "/hobbies/photography/monkey-at-window.jpg", alt: "Monkey sitting behind a window grille overlooking the city", caption: "A visitor at the window" },
      { src: "/hobbies/photography/builders-at-work.jpg", alt: "Construction workers building a concrete wall", caption: "Work in progress" },
      { src: "/hobbies/photography/dreu-street-scene.jpg", alt: "Street-side scene outside a building marked Dreu", caption: "A quiet street scene" },
    ],
  },
  drawing: {
    title: "Drawing",
    Icon: Pencil,
    intro: "Drawing gives me a relaxed space to sketch ideas and explore visual details.",
    note: "This page will grow into a small collection of sketches, studies, and works in progress.",
    gallery: [],
  },
  movies: {
    title: "Movies",
    Icon: Clapperboard,
    intro: "I enjoy films that stay with me long after the credits roll.",
    note: "A place for favorite films, memorable scenes, and stories worth revisiting.",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(hobbies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hobby = hobbies[slug as keyof typeof hobbies];
  return { title: hobby ? `${hobby.title} | Saransriniv` : "Hobby | Saransriniv" };
}

async function HobbyPageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hobby = hobbies[slug as keyof typeof hobbies];
  if (!hobby) notFound();

  if (slug === "movies") return (
    <main className="hobby-full-page movie-full-page" id="main">
      <div className="hobby-page-toolbar"><Link className="text-link back-link" href="/#hobbies">← Back to hobbies</Link><ThemeToggle /></div>
      <header className="hobby-page-heading"><span className="hobby-page-icon" aria-hidden="true"><hobby.Icon size={30} strokeWidth={1.6} /></span><div><h1>{hobby.title}</h1><p>{hobby.intro}</p></div></header>
      <MovieGallery />
      <footer className="hobby-page-footer"><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
    </main>
  );

  return (
    <main className="hobby-full-page" id="main">
      <div className="hobby-page-toolbar"><Link className="text-link back-link" href="/#hobbies">← Back to hobbies</Link><ThemeToggle /></div>
      <header className="hobby-page-heading">
        <span className="hobby-page-icon" aria-hidden="true"><hobby.Icon size={30} strokeWidth={1.6} /></span>
        <div><h1>{hobby.title}</h1><p>{hobby.intro}</p></div>
      </header>
      {"gallery" in hobby ? <GalleryCarousel key={slug} title={hobby.title} images={hobby.gallery} /> : <section className="hobby-page-content"><p>{hobby.note}</p></section>}
      <footer className="hobby-page-footer"><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
    </main>
  );
}

export default function HobbyPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="hobby-full-page" aria-busy="true" />}><HobbyPageContent params={params} /></Suspense>;
}
