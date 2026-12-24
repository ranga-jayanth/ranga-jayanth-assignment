import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionHead, usePrefersReducedMotion } from './ui.jsx';

gsap.registerPlugin(ScrollTrigger);

/* Scroll-driven video story, shared by two sections.

   The "video" is 240 still frames painted on a canvas; scroll position picks
   the frame, so scrolling down plays forward and scrolling up plays backward.
   48 frames belong to each of the five steps. Between two frames the canvas
   cross-fades, so slow scrolling glides instead of stepping.

   Pass video="…mp4" instead of frames to use a real, self-playing video as
   the picture; the cards and progress line still follow the scroll.

   variant="split"  video on one side, heading fixed on the other, cards slide up
   variant="cover"  video fills the whole section, one glass card on top of it   */

const FRAME_COUNT = 240;
const FIRST_BATCH = 30;
const PINNED = '(min-width: 64em) and (min-height: 38em)';

const frameSrc = (dir, n) => `${import.meta.env.BASE_URL}${dir}/frame_${String(n + 1).padStart(4, '0')}.webp`;

export default function ScrollStory({
  id, titleId, variant = 'split', reverse = false, frames: dir, video,
  eyebrow, title, intro, steps, closing, videoLabel, stillAlt,
}) {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const viewportRef = useRef(null);
  const cardsRef = useRef(null);
  const count = steps.length;

  useEffect(() => {
    if (reduced) return undefined;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;   // no canvas when a real video is used
    const film = videoRef.current;
    const list = cardsRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const images = new Array(FRAME_COUNT).fill(null);
    let wanted = 0;        // fractional frame position, e.g. 41.3
    let painted = -1;
    let cancelled = false;

    /* ---- frames: the first 30 first, then the rest in the background.
            Nothing is fetched until the section is a few screens away. ---- */
    const load = (n) => new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { images[n] = img; if (!cancelled) draw(true); resolve(); };
      img.onerror = resolve;
      img.src = frameSrc(dir, n);
    });
    const loadRange = async (from, to, lanes) => {
      let next = from;
      const lane = async () => { while (next < to && !cancelled) await load(next++); };
      await Promise.all(Array.from({ length: lanes }, lane));
    };
    const nearby = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      nearby.disconnect();
      loadRange(0, FIRST_BATCH, 6).then(() => loadRange(FIRST_BATCH, FRAME_COUNT, 3));
    }, { rootMargin: '300% 0px' });
    if (canvas) nearby.observe(root);

    /* ---- real video (when given): plays on its own, only while on screen ---- */
    const onScreen = new IntersectionObserver(([entry]) => {
      if (!film) return;
      if (entry.isIntersecting) film.play().catch(() => {}); else film.pause();
    }, { rootMargin: '10% 0px' });
    if (film) onScreen.observe(root);

    /* ---- canvas ---- */
    // If the wanted frame has not arrived yet, show the nearest earlier one.
    const nearest = (n) => { for (let i = n; i >= 0; i--) if (images[i]) return i; return -1; };
    const paint = (img, alpha) => {
      const { width: w, height: h } = canvas;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);   // cover
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    };
    function draw(force) {
      if (!canvas || (!force && wanted === painted)) return;
      const base = Math.floor(wanted);
      const n = nearest(base);
      if (n < 0) return;
      paint(images[n], 1);
      // Blend toward the next frame by the fractional part.
      const mix = wanted - base;
      const next = images[base + 1];
      if (n === base && next && mix > 0.02) paint(next, mix);
      painted = wanted;
    }
    const fit = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(box.width * dpr));
      canvas.height = Math.max(1, Math.round(box.height * dpr));
      ctx.imageSmoothingQuality = 'high';
      draw(true);
    };
    const sizeWatcher = new ResizeObserver(fit);
    if (canvas) sizeWatcher.observe(canvas);

    /* ---- scroll: one scrubbed tween drives frame, cards and progress line ---- */
    let current = 0;
    const apply = (p, slide) => {
      if (cancelled) return;   // GSAP renders once more while reverting on unmount
      wanted = p * (FRAME_COUNT - 1);
      draw(false);
      root.style.setProperty('--pn-p', p.toFixed(4));

      const index = Math.min(count - 1, Math.floor(p * count));
      if (index !== current) { current = index; setStep(index); }

      // Split layout, pinned: slide the card list up so the active card stays in view.
      if (!slide) { list.style.transform = ''; return; }
      const cards = list.children;
      const pos = Math.min(count - 1, Math.max(0, p * count - 0.5));
      const a = Math.floor(pos);
      const b = Math.min(count - 1, a + 1);
      const top = cards[a].offsetTop + (cards[b].offsetTop - cards[a].offsetTop) * (pos - a);
      const overflow = Math.max(0, list.scrollHeight - viewport.clientHeight);
      list.style.transform = `translate3d(0, ${-Math.min(top, overflow).toFixed(1)}px, 0)`;
    };

    const mm = gsap.matchMedia();
    const state = { p: 0 };
    const story = (trigger, start, end, slide) => {
      gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: () => apply(state.p, slide),
        scrollTrigger: { trigger, start, end, scrub: 0.8 },
      });
      apply(state.p, slide);
    };
    // Desktop: the section is pinned for the length of its 500vh track.
    mm.add(PINNED, () => story(track, 'top top', 'bottom bottom', variant === 'split'));
    // Phones / short screens: the video sticks, the cards scroll past it.
    mm.add(`not all and ${PINNED}`, () => story(list, 'top 74%', 'bottom 74%', false));

    // Sections above change height after load (pinned rails, images): re-measure.
    let refreshTimer;
    const pageWatcher = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    pageWatcher.observe(document.body);

    return () => {
      cancelled = true;
      clearTimeout(refreshTimer);
      nearby.disconnect();
      onScreen.disconnect();
      if (film) film.pause();
      sizeWatcher.disconnect();
      pageWatcher.disconnect();
      mm.revert();
    };
  }, [reduced, dir, video, variant, count]);

  const classes = ['pn', `pn--${variant}`];
  if (reverse) classes.push('pn--reverse');
  if (reduced) classes.push('pn--static');

  return (
    <section id={id} ref={rootRef} className={classes.join(' ')} aria-labelledby={titleId}>
      <div className="pn__track" ref={trackRef}>
        <div className="pn__pin">
          <div className="container pn__layout">
            <div className="pn__head">
              <SectionHead align="left" eyebrow={eyebrow} title={title} id={titleId}>{intro}</SectionHead>
            </div>

            <div className="pn__media">
              {video
                // Reduced motion: no autoplay, so the first frame shows as a still.
                ? <video ref={videoRef} src={`${import.meta.env.BASE_URL}${video}`} muted loop playsInline preload="metadata" aria-label={videoLabel} />
                : reduced
                  ? <img src={frameSrc(dir, 0)} alt={stillAlt} width="960" height="540" loading="lazy" decoding="async" />
                  : <canvas ref={canvasRef} role="img" aria-label={videoLabel} />}
              <div className={`pn__closing${step === count - 1 || reduced ? ' is-shown' : ''}`}>
                <strong>{closing.title}</strong>
                <span>{closing.text}</span>
              </div>
              <span className="pn__bar pn__bar--media" aria-hidden="true"><i /></span>
            </div>

            <div className="pn__panel">
              <div className="pn__viewport" ref={viewportRef}>
                <ul className="pn__cards" ref={cardsRef}>
                  {steps.map(({ icon: Icon, title: stepTitle, text }, i) => (
                    <li key={stepTitle} className={`pn-card${step === i ? ' is-active' : ''}`}>
                      <span className="pn-card__tag" aria-hidden="true"><b>{String(i + 1).padStart(2, '0')}</b>{eyebrow}</span>
                      <span className="icon-badge" aria-hidden="true"><Icon /></span>
                      <div>
                        <h3>{stepTitle}</h3>
                        <p>{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pn__progress" aria-hidden="true">
                <span className="pn__bar"><i /></span>
                <span className="pn__count">{step + 1} of {count}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
