"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Movie = { id: string; src: string; alt: string; caption: string; description?: string; createdAt?: string };
const seedMovie: Movie = {
  id: "meiyazhagan-poster",
  src: "/hobbies/movies/meiyazhagan-poster.jpg",
  alt: "Meiyazhagan Tamil film poster",
  caption: "Meiyazhagan",
  description: "A film in my collection. Add a personal note about it from the dashboard.",
};

export function MovieGallery() {
  const [movies, setMovies] = useState<Movie[]>([seedMovie]);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/photography?category=movies", { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json() as { photos: Movie[] };
        if (mounted) setMovies([seedMovie, ...result.photos]);
      } catch { /* Keep the bundled first poster available if the database is offline. */ }
    };
    void refresh();
    window.addEventListener("portfolio:photography-updated", refresh);
    return () => { mounted = false; window.removeEventListener("portfolio:photography-updated", refresh); };
  }, []);

  const step = useCallback((by: number) => setActive((index) => index === null ? null : (index + by + movies.length) % movies.length), [movies.length]);
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [active, step]);

  return <>
    <section className="movie-wall" aria-label="Movie poster wall">
      {[0, 1, 2, 3, 4].map((column) => <div className="movie-wall-column" key={column} style={{ transform: `rotateY(${(column - 2) * 2}deg)` }}>
        <div className="movie-wall-track" style={{ "--movie-duration": `${42 + column * 3}s`, "--movie-delay": `${-column * 8}s` } as React.CSSProperties}>
          {Array.from({ length: 16 }, (_, index) => {
            const movieIndex = (index % 8 + column) % movies.length;
            const movie = movies[movieIndex];
            return <button className="movie-wall-poster" type="button" key={`${column}-${index}-${movie.id}`} onClick={() => setActive(movieIndex)} aria-label={`View ${movie.caption}`}>
              <Image src={movie.src} alt={movie.alt} fill sizes="(max-width: 600px) 42vw, 18vw" unoptimized />
              <span>{movie.caption}</span>
            </button>;
          })}
        </div>
      </div>)}
      <div className="movie-wall-vignette" aria-hidden="true" />
      <p className="movie-wall-hint"><span>{movies.length} {movies.length === 1 ? "poster" : "posters"}</span><span aria-hidden="true"> · </span><span>Select a poster to see more</span></p>
    </section>
    {active !== null && movies[active] && <div className="movie-detail" role="dialog" aria-modal="true" aria-label={`${movies[active].caption} details`} onClick={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
      <button className="movie-detail-close" type="button" onClick={() => setActive(null)} aria-label="Close movie details"><X size={22} /></button>
      <button className="movie-detail-arrow previous" type="button" onClick={() => step(-1)} aria-label="Previous movie"><ChevronLeft /></button>
      <div className="movie-detail-layout">
        <div className="movie-detail-poster"><Image src={movies[active].src} alt={movies[active].alt} fill sizes="(max-width: 700px) 90vw, 45vw" priority unoptimized /></div>
        <article className="movie-detail-copy"><p className="eyebrow">MOVIE COLLECTION</p><h2>{movies[active].caption}</h2><p>{movies[active].description || "No notes added yet."}</p><span>{String(active + 1).padStart(2, "0")} / {String(movies.length).padStart(2, "0")}</span></article>
      </div>
      <button className="movie-detail-arrow next" type="button" onClick={() => step(1)} aria-label="Next movie"><ChevronRight /></button>
    </div>}
  </>;
}
