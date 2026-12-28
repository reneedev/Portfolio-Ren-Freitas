import { useEffect, useState } from "react";
import { carouselSelectedPhotos } from "../collections";
import { translations, type Language } from "../translations";

const carouselPhotos = carouselSelectedPhotos;
const MAX_DOTS = 12;

export default function HeroCarousel({ language }: { language: Language }) {
  const t = translations[language];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = carouselPhotos.length;

  useEffect(() => {
    if (paused || total < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % total);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  if (total === 0) return null;

  return (
    <section
      className="hero-carousel"
      aria-label={t.heroLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hero-stage">
        {carouselPhotos.map((photo, index) => {
          const near =
            index === active ||
            index === (active + 1) % total ||
            index === (active - 1 + total) % total;
          if (!near) return null;

          return (
            <img
              key={photo.src}
              className={`hero-slide ${index === active ? "is-active" : ""}`}
              src={photo.src}
              alt={photo.alt}
              draggable="false"
              loading={index < 2 ? "eager" : "lazy"}
              decoding="async"
            />
          );
        })}

        {total <= MAX_DOTS && (
          <div className="carousel-controls" aria-label={t.choosePhoto}>
            {carouselPhotos.map((photo, index) => (
              <button
                key={photo.src}
                className={`carousel-dot ${index === active ? "is-active" : ""}`}
                aria-label={`${t.showPhoto} ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => setActive(index)}
              />
            ))}
          </div>
        )}
        <span className="carousel-count">
          {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </section>
  );
}
