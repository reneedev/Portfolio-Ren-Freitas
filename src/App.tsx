import HeroCarousel from "./components/HeroCarousel";
import { allPhotos, photoSeries, portfolioVideos, type PhotoSeries } from "./collections";
import { aboutParagraphs, aboutPortrait } from "./about";
import { translations, type Language } from "./translations";
import { useEffect, useState } from "react";

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try { return window.localStorage.getItem("portfolio-language") === "en" ? "en" : "pt"; }
    catch { return "pt"; }
  });
  const t = translations[language];
  const [activeSeries, setActiveSeries] = useState<PhotoSeries | null>(null);
  const [lightbox, setLightbox] = useState<{ photos: typeof allPhotos; index: number } | null>(null);
  const lightboxPhotos = lightbox?.photos ?? [];
  const activePhoto = lightbox ? lightbox.photos[lightbox.index] : null;

  useEffect(() => {
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
    document.title = t.pageTitle;
    try { window.localStorage.setItem("portfolio-language", language); } catch { /* Language still works for this visit. */ }
  }, [language, t.pageTitle]);

  useEffect(() => {
    if (!lightbox && !activeSeries) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightbox(null);
        setActiveSeries(null);
      }
      if (lightbox && event.key === "ArrowRight") {
        setLightbox((current) => current && { ...current, index: (current.index + 1) % current.photos.length });
      }
      if (lightbox && event.key === "ArrowLeft") {
        setLightbox((current) => current && { ...current, index: (current.index - 1 + current.photos.length) % current.photos.length });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.toggle("lightbox-open", Boolean(lightbox || activeSeries));
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("lightbox-open");
    };
  }, [lightbox, activeSeries]);

  const openPhoto = (photos: typeof allPhotos, index: number) => setLightbox({ photos, index });

  return (
    <main lang={language === "pt" ? "pt-BR" : "en"}>
      <header className="site-header">
        <a className="wordmark" href="#inicio" aria-label={t.home}>Renê Freitas</a>
        <nav aria-label={t.navigation}>
          <a href="#selecionadas">{t.selected}</a>
          <a href="#series">{t.series}</a>
          <a href="#sobre">{t.aboutContact}</a>
          <span className="language-switch" role="group" aria-label={t.language}>
            <button type="button" aria-pressed={language === "pt"} onClick={() => setLanguage("pt")}>PT</button>
            <span aria-hidden="true">/</span>
            <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
          </span>
        </nav>
      </header>

      <div id="inicio" className="page-shell">
        <HeroCarousel language={language} />

        <section className="intro">
          <p className="eyebrow">{t.introEyebrow}</p>
          <h1>{t.introTitle}</h1>
          <p className="intro-copy">{t.introCopy}</p>
        </section>

        {portfolioVideos.length > 0 && (
          <section className="selected-work video-section video-feature" id="videos">
            <div className="section-heading"><span>{t.films}</span><span>{String(portfolioVideos.length).padStart(2, "0")} {t.videos}</span></div>
            <p className="section-intro">{t.videoIntro}</p>
            <div className="video-grid">
              {portfolioVideos.map((video, index) => (
                <figure className={`video-item ${index === 0 ? "video-item-featured" : ""}`} key={video.src}>
                  <video src={video.src} controls playsInline preload="metadata" aria-label={video.title} />
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="selected-work" id="selecionadas">
          <div className="section-heading">
            <span>{t.photographs}</span>
            <span>{String(allPhotos.length).padStart(2, "0")} {t.images}</span>
          </div>
          {allPhotos.length > 0 ? (
            <div className="featured-grid">
              {allPhotos.map((photo, index) => (
                <figure key={photo.src} className="work-item">
                  <button className="photo-trigger" onClick={() => openPhoto(allPhotos, index)} aria-label={`${t.enlargePhoto}: ${photo.caption}`}>
                    <img src={photo.src} alt={photo.alt} loading={index < 4 ? "eager" : "lazy"} />
                  </button>
                </figure>
              ))}
            </div>
          ) : (
            <p className="empty-state">{t.emptyPhotos}</p>
          )}
        </section>

        <section className="selected-work series-section" id="series">
          <div className="section-heading">
            <span>{t.selectedSeries}</span>
            <span>{String(photoSeries.length).padStart(2, "0")} {t.collections}</span>
          </div>
          <p className="section-intro">{t.seriesIntro}</p>
          <div className="series-grid">
            {photoSeries.map((series) => {
              const cover = series.photos[0];
              return (
                <button className="series-card" key={series.name} onClick={() => setActiveSeries(series)} aria-label={`${t.viewSeries}: ${series.name}`}>
                  <span className="series-cover"><img src={cover.src} alt="" loading="lazy" /><span className="series-open">{t.viewSeries} ↗</span></span>
                  <span className="series-card-caption"><strong>{series.name}</strong><span>{String(series.photos.length).padStart(2, "0")} {t.photos}</span></span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="about-section" id="sobre" aria-labelledby="about-title">
          {aboutPortrait && (
            <div className="about-portrait">
              <img src={aboutPortrait} alt={t.aboutAlt} loading="lazy" decoding="async" />
            </div>
          )}
          <div className="about-copy">
            <p className="eyebrow">{t.aboutEyebrow}</p>
            <h2 id="about-title">{t.aboutTitle}<span>.</span></h2>
            <div className="about-biography">
              {aboutParagraphs[language].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="about-links">
              <a href="https://www.instagram.com/reneffreitas/" target="_blank" rel="noreferrer">{t.instagram} <span>@reneffreitas ↗</span></a>
              <a href="mailto:reneprofile.fm@gmail.com">{t.email} <span>reneprofile.fm@gmail.com ↗</span></a>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <span>{t.copyright}</span>
          <span>{t.footerNote}</span>
        </footer>
      </div>

      {activeSeries && !lightbox && (
        <div className="series-preview" role="dialog" aria-modal="true" aria-label={`${t.photoSeries}: ${activeSeries.name}`} onClick={() => setActiveSeries(null)}>
          <button className="lightbox-close" onClick={() => setActiveSeries(null)} aria-label={t.close}>×</button>
          <div className="series-preview-content" onClick={(event) => event.stopPropagation()}>
            <div className="series-preview-heading"><div><p className="eyebrow">{t.photoSeries}</p><h2>{activeSeries.name}</h2></div><span>{String(activeSeries.photos.length).padStart(2, "0")} {t.photos}</span></div>
            <div className="series-preview-grid">
              {activeSeries.photos.map((photo, index) => (
                <button className="series-preview-photo" key={photo.src} onClick={() => openPhoto(activeSeries.photos, index)} aria-label={`${t.enlargePhoto} ${index + 1}: ${photo.caption}`}>
                  <img src={photo.src} alt={photo.alt} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activePhoto && lightbox && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={activePhoto.caption} onClick={() => setLightbox(null)}>
          <button className="lightbox-close" onClick={() => setLightbox(null)} aria-label={t.close}>×</button>
          {lightboxPhotos.length > 1 && <button className="lightbox-arrow lightbox-prev" onClick={(event) => { event.stopPropagation(); setLightbox((current) => current && { ...current, index: (current.index - 1 + current.photos.length) % current.photos.length }); }} aria-label={t.previousPhoto}>←</button>}
          <img src={activePhoto.src} alt={activePhoto.alt} onClick={(event) => event.stopPropagation()} />
          {lightboxPhotos.length > 1 && <button className="lightbox-arrow lightbox-next" onClick={(event) => { event.stopPropagation(); setLightbox((current) => current && { ...current, index: (current.index + 1) % current.photos.length }); }} aria-label={t.nextPhoto}>→</button>}
          <div className="lightbox-caption"><span>{activePhoto.caption}</span><span>{String(lightbox.index + 1).padStart(2, "0")} / {String(lightboxPhotos.length).padStart(2, "0")}</span></div>
        </div>
      )}
    </main>
  );
}
