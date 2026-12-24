import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './ui.jsx';
import shipArriving from '../assets/video/ship-arriving.mp4';
import portDusk from '../assets/video/port-dusk.mp4';
// Stock clips from mixkit.co under the Mixkit Stock Video Free License:
// "Plane arriving to an airport terminal" (4367) and "Trailers on a foggy road" (1919).
import planeArriving from '../assets/video/plane-arriving.mp4';
import trucksRoad from '../assets/video/trucks-road.mp4';
import heroShip from '../assets/img/hero-ship.jpg';
import heroShipSm from '../assets/img/hero-ship-sm.jpg';
import heroAir from '../assets/img/hero-air.jpg';
import heroAirSm from '../assets/img/hero-air-sm.jpg';
import heroLand from '../assets/img/hero-land.jpg';
import heroLandSm from '../assets/img/hero-land-sm.jpg';
import heroPort from '../assets/img/hero-port.jpg';
import heroPortSm from '../assets/img/hero-port-sm.jpg';

/**
 * One background scene: a photograph, with an optional film clip fading in
 * over it once the clip is actually playing. Photo-only scenes drift slowly
 * closer while they are on screen so they never sit completely still.
 */
function Scene({ shown, src, srcSet, clip, withFilm, eager }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  // Only the scene on screen plays; the others are paused and rewound.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const sync = () => {
      if (shown && !document.hidden) {
        video.play().catch(() => { /* autoplay blocked — the photo stays visible */ });
      } else {
        video.pause();
        if (!shown) video.currentTime = 0;
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [shown, withFilm]);

  return (
    <div className={`hero__scene${shown ? ' is-active' : ''}${clip ? '' : ' hero__scene--photo'}`}>
      <img
        className="hero__poster"
        src={src}
        srcSet={srcSet}
        sizes="100vw"
        alt=""
        width="1920"
        height="1200"
        decoding="async"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
      />
      {clip && withFilm && (
        <video
          ref={videoRef}
          className={`hero__video${playing ? ' is-active' : ''}`}
          src={clip}
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
        />
      )}
    </div>
  );
}

/**
 * Hero background. There is one scene per service named in the rotating
 * caption, and `index` (owned by Hero) says which one is showing, so the
 * picture always matches the words: sea freight, air freight, land transport,
 * multi-modal. Each scene is a film clip over its own poster photograph.
 *
 * Film is skipped (photos only) when the visitor prefers reduced motion, is on
 * a phone-sized screen, or has data saver switched on, and is only requested
 * after the page has finished loading. Decorative: aria-hidden by the parent.
 */
export default function HeroMedia({ index }) {
  const reduced = usePrefersReducedMotion();
  const [withFilm, setWithFilm] = useState(false);

  useEffect(() => {
    if (reduced) return undefined;
    const roomy = window.matchMedia('(min-width: 48em)').matches;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!roomy || saveData) return undefined;
    let timer = 0;
    const start = () => { timer = window.setTimeout(() => setWithFilm(true), 600); };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      window.clearTimeout(timer);
    };
  }, [reduced]);

  return (
    <div className="hero__slides" data-parallax>
      <Scene shown={index === 0} src={heroShip} srcSet={`${heroShipSm} 960w, ${heroShip} 1920w`} clip={shipArriving} withFilm={withFilm} eager />
      <Scene shown={index === 1} src={heroAir} srcSet={`${heroAirSm} 960w, ${heroAir} 1920w`} clip={planeArriving} withFilm={withFilm} />
      <Scene shown={index === 2} src={heroLand} srcSet={`${heroLandSm} 960w, ${heroLand} 1920w`} clip={trucksRoad} withFilm={withFilm} />
      <Scene shown={index === 3} src={heroPort} srcSet={`${heroPortSm} 960w, ${heroPort} 1920w`} clip={portDusk} withFilm={withFilm} />
    </div>
  );
}
