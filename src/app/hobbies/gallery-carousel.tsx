"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import gsap from "gsap";

type GalleryImage = { src: string; alt: string; caption: string };

type DepthCarouselProps = {
  items: readonly GalleryImage[];
  depth?: number;
  spread?: number;
  tilt?: number;
  tiltDirection?: "left" | "right";
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  blur?: number;
  autoplay?: boolean;
  loop?: boolean;
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  tint?: string;
  duration?: number;
  ease?: string;
  autoplayDelay?: number;
  showControls?: boolean;
  showIndicators?: boolean;
};

function DepthCarousel({
  items,
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = "right",
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  autoplay = false,
  loop = true,
  cardWidth = 400,
  cardHeight = 380,
  radius = 18,
  tint = "#05060a",
  duration = 700,
  ease = "power3.out",
  autoplayDelay = 3200,
  showControls = true,
  showIndicators = true,
}: DepthCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const currentRef = useRef(0);
  const pointerStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const suppressClick = useRef(false);
  const maxOffset = Math.max(1, Math.floor(visibleCards / 2));
  const boundedOffset = Math.min(maxOffset, 2);
  const responsiveSpread = Math.min(spread, Math.max(140, viewportWidth * 0.46));
  const cardSpread = items.length <= 3 ? responsiveSpread * 1.5 : responsiveSpread;

  const wrapIndex = useCallback((index: number) => (index % items.length + items.length) % items.length, [items.length]);

  const goTo = useCallback((index: number) => {
    const destination = loop ? wrapIndex(index) : Math.min(items.length - 1, Math.max(0, index));
    if (!loop && destination === currentRef.current) return;
    const direction = index === currentRef.current ? 0 : (index - currentRef.current + items.length) % items.length === 1 ? 1 : -1;
    currentRef.current = destination;
    setCurrent(destination);

    cardRefs.current.forEach((card, itemIndex) => {
      if (!card) return;
      let offset = itemIndex - destination;
      if (loop) {
        if (offset > items.length / 2) offset -= items.length;
        if (offset < -items.length / 2) offset += items.length;
      }
      const distance = Math.abs(offset);
      const visible = distance <= boundedOffset;
      const side = offset * cardSpread;
      const turn = offset === 0 ? 0 : (offset > 0 ? 1 : -1) * tilt * (tiltDirection === "right" ? 1 : -1);
      const scale = offset === 0 ? 1 : Math.max(0.76, 1 - distance * falloff * 0.38);
      const shade = offset === 0 ? 0 : Math.min(0.78, distance * 0.55);
      const blurAmount = offset === 0 ? 0 : Math.min(12, distance * 7);

      gsap.to(card, {
        x: side,
        z: -Math.min(depth, distance * depth * 0.8),
        rotationY: turn,
        scale,
        opacity: visible ? 1 - shade : 0,
        filter: `blur(${blurAmount}px) brightness(${offset === 0 ? 1 : 0.36})`,
        duration: duration / 1000,
        ease,
        zIndex: items.length - distance,
        pointerEvents: offset === 0 ? "auto" : visible ? "auto" : "none",
      });
      card.setAttribute("aria-hidden", String(!visible));
      card.tabIndex = offset === 0 ? 0 : -1;
    });

    if (direction === 0 && stageRef.current) {
      gsap.set(stageRef.current, { perspective });
    }
  }, [boundedOffset, cardSpread, depth, duration, ease, falloff, items.length, loop, perspective, tilt, tiltDirection, wrapIndex, blur]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    pointerStart.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    suppressClick.current = event.target instanceof Element && Boolean(event.target.closest(".depth-card"));
    goTo(currentRef.current + (deltaX < 0 ? 1 : -1));
  };

  useEffect(() => {
    goTo(currentRef.current);
  }, [goTo]);

  useEffect(() => {
    const updateViewportWidth = () => setViewportWidth(window.innerWidth);
    updateViewportWidth();
    window.addEventListener("resize", updateViewportWidth);
    return () => window.removeEventListener("resize", updateViewportWidth);
  }, []);

  useEffect(() => {
    if (!autoplay || items.length < 2) return;
    const timer = window.setInterval(() => goTo(currentRef.current + 1), autoplayDelay);
    return () => window.clearInterval(timer);
  }, [autoplay, autoplayDelay, goTo, items.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [lightboxOpen]);

  return (
    <section className="depth-gallery" aria-label="Image gallery">
      <div className="depth-stage" ref={stageRef} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { pointerStart.current = null; }} style={{ "--gallery-tint": tint } as React.CSSProperties}>
        {items.map((item, index) => (
          <button
            className="depth-card"
            key={item.src}
            ref={(element) => { cardRefs.current[index] = element; }}
            type="button"
            aria-label={index === current ? `View ${item.caption} full size` : `Show ${item.caption}`}
            aria-pressed={index === current}
            style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
            onClick={() => {
              if (suppressClick.current) { suppressClick.current = false; return; }
              if (index !== current) goTo(index);
              else setLightboxOpen(true);
            }}
          >
            <img src={item.src} alt={item.alt} draggable={false} />
            <span className="depth-card-shade" />
            <span className="depth-card-caption">{item.caption}</span>
          </button>
        ))}
      </div>
      {showControls && <div className="depth-gallery-controls">
        <span className="depth-gallery-count" aria-live="polite">{String(current + 1).padStart(2, "0")} <span>/</span> {String(items.length).padStart(2, "0")}</span>
        <div className="gallery-buttons">
          <button type="button" onClick={() => goTo(current - 1)} aria-label="Previous image"><ArrowLeft size={18} /></button>
          <button type="button" onClick={() => goTo(current + 1)} aria-label="Next image"><ArrowRight size={18} /></button>
        </div>
      </div>}
      {showIndicators && <div className="gallery-dots" aria-label="Choose an image">
        {items.map((item, index) => <button key={item.src} type="button" className={index === current ? "active" : ""} aria-label={`Show image ${index + 1}: ${item.caption}`} aria-current={index === current ? "true" : undefined} onClick={() => goTo(index)} />)}
      </div>}
      {lightboxOpen && <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={`${imageCaption(items[current])} full-size view`} onMouseDown={(event) => { if (event.target === event.currentTarget) setLightboxOpen(false); }}>
        <button className="lightbox-close" type="button" aria-label="Close full-size image" onClick={() => setLightboxOpen(false)}><X size={22} /></button>
        <button className="lightbox-arrow lightbox-previous" type="button" aria-label="Previous image" onClick={() => goTo(current - 1)}><ArrowLeft size={22} /></button>
        <figure className="lightbox-figure">
          <img src={items[current].src} alt={items[current].alt} />
          <figcaption>{items[current].caption}</figcaption>
        </figure>
        <button className="lightbox-arrow lightbox-next" type="button" aria-label="Next image" onClick={() => goTo(current + 1)}><ArrowRight size={22} /></button>
      </div>}
    </section>
  );
}

function imageCaption(item: GalleryImage) { return item.caption; }

export function GalleryCarousel({ title, images }: { title: string; images: readonly GalleryImage[] }) {
  const [galleryImages, setGalleryImages] = useState<readonly GalleryImage[]>(images);
  const category = title.toLowerCase() === "drawing" ? "drawing" : "photography";

  useEffect(() => {
    let active = true;
    const refreshPhotos = async () => {
      try {
        const response = await fetch(`/api/photography?category=${category}`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json() as { photos?: GalleryImage[] };
        if (active && Array.isArray(result.photos)) setGalleryImages([...result.photos, ...images]);
      } catch {
        // Keep the curated gallery visible when local uploads are unavailable.
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refreshPhotos();
    };
    void refreshPhotos();
    window.addEventListener("focus", refreshWhenVisible);
    window.addEventListener("portfolio:photography-updated", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshWhenVisible);
      window.removeEventListener("portfolio:photography-updated", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [category, images]);

  if (galleryImages.length === 0) {
    return <div className="gallery-full-bleed gallery-empty"><p>No drawings have been added yet. New artwork will appear here.</p></div>;
  }

  return (
    <div className="gallery-full-bleed">
      <DepthCarousel
        items={galleryImages}
        depth={600}
        spread={680}
        tilt={8}
        tiltDirection="right"
        perspective={1400}
        visibleCards={4}
        falloff={0.2}
        blur={6}
        autoplay={false}
        loop
        cardWidth={860}
        cardHeight={780}
        radius={18}
        tint="#05060a"
        duration={700}
        ease="power3.out"
        autoplayDelay={3200}
        showControls
        showIndicators
      />
      <p className="gallery-hint">Select a card or use the arrows to browse {title.toLowerCase()}.</p>
    </div>
  );
}
