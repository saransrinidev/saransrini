"use client";

type DriftItem = { image: string; title: string; href: string };
type DriftWallProps = {
  items: readonly DriftItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  tilt?: number;
  turn?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: "up" | "down";
  variance?: number;
  parallax?: number;
  lift?: number;
  fade?: number;
  dim?: number;
  overlayColor?: string;
  radius?: number;
  roll?: number;
  pauseOnHover?: boolean;
  grayscale?: boolean;
};

export default function DriftWall({
  items,
  columns = 5,
  tileWidth = 160,
  tileHeight = 134,
  gap = 20,
  tilt = 0,
  turn = 5,
  perspective = 2400,
  depth = 0,
  speed = 42,
  direction = "up",
  variance = 0.45,
  parallax = 2,
  lift = 0,
  fade = 0,
  dim = 1,
  overlayColor = "#0b0b0c",
  radius = 0,
  roll = 0,
  pauseOnHover = false,
  grayscale = false,
}: DriftWallProps) {
  const repeats = 6;
  const sequenceLength = items.length * repeats;
  const distance = sequenceLength * tileHeight + (sequenceLength - 1) * gap;
  const duration = Math.max(1, distance / Math.max(1, speed));

  return (
    <section
      className={`drift-wall${pauseOnHover ? " pause-on-hover" : ""}`}
      aria-label="Movie image wall"
      style={{
        "--wall-columns": columns,
        "--wall-width": `${tileWidth}px`,
        "--wall-height": `${tileHeight}px`,
        "--wall-gap": `${gap}px`,
        "--wall-perspective": `${perspective}px`,
        "--wall-tilt": `${tilt}deg`,
        "--wall-turn": `${turn}deg`,
        "--wall-depth": `${depth}px`,
        "--wall-parallax": `${parallax}px`,
        "--wall-radius": `${radius}px`,
        "--wall-dim": dim,
        "--wall-grayscale": grayscale ? "1" : "0",
        "--wall-overlay": overlayColor,
        "--wall-fade": fade,
        "--wall-lift": `${lift}px`,
        "--wall-roll": `${roll}deg`,
      } as React.CSSProperties}
    >
      {Array.from({ length: columns }, (_, columnIndex) => {
        const columnItems = Array.from({ length: repeats }, (_, repeatIndex) =>
          items[(columnIndex + repeatIndex) % items.length],
        );
        return (
          <div className="drift-wall-column" key={columnIndex} style={{
            "--column-index": columnIndex,
            "--column-turn": `${(columnIndex - (columns - 1) / 2) * turn}deg`,
            "--column-variance": 1 + ((columnIndex % 3) - 1) * variance,
            "--column-duration": `${duration / (1 + ((columnIndex % 3) - 1) * variance)}s`,
            "--column-delay": `${-columnIndex * duration / columns}s`,
            "--column-direction": direction === "up" ? "normal" : "reverse",
          } as React.CSSProperties}>
            <div className="drift-wall-track">
              {[...columnItems, ...columnItems].map((item, itemIndex) => (
                <a className="drift-wall-tile" href={item.href} target="_blank" rel="noreferrer" key={`${columnIndex}-${itemIndex}-${item.title}`} title={item.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span>{item.title}</span>
                </a>
              ))}
            </div>
          </div>
        );
      })}
      <span className="drift-wall-tint" aria-hidden="true" />
      <span className="visually-hidden">Parallax amount {parallax}; pause on hover {String(pauseOnHover)}.</span>
    </section>
  );
}

export const movieWallItems: DriftItem[] = [
  { image: "https://picsum.photos/id/1015/600/400", title: "Peaks", href: "https://example.com/one" },
  { image: "https://picsum.photos/id/1025/600/400", title: "Pup", href: "https://example.com/two" },
  { image: "https://picsum.photos/id/1039/600/400", title: "Falls", href: "https://example.com/three" },
];
