import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import OptimizedImage from "../OptimizedImage.jsx";
import "./tokyo-split-gallery.css";

const CARD_LAYOUT = [
  { portalOffset: { x: -48, y: -30 }, portalRotate: -15, target: { x: -22, y: -28, rotate: -4, scale: 0.65, w: 16, h: 21 }, targetSm: { x: -22, y: -30 }, z: 2 },
  { portalOffset: { x: 48, y: -20 }, portalRotate: 15, target: { x: 34, y: -20, rotate: 6, scale: 0.85, w: 17, h: 30 }, targetSm: { x: 22, y: -30 }, z: 3 },
  { portalOffset: { x: -45, y: -10 }, portalRotate: -10, target: { x: -38, y: 0, rotate: -2, scale: 0.85, w: 14, h: 30 }, targetSm: { x: -22, y: -15 }, z: 4 },
  { portalOffset: { x: 45, y: 0 }, portalRotate: 10, target: { x: 4, y: -24, rotate: 3, scale: 0.75, w: 24, h: 28 }, targetSm: { x: 22, y: -15 }, z: 5 },
  { portalOffset: { x: -42, y: 10 }, portalRotate: -5, target: { x: 38, y: 8, rotate: -3, scale: 0.75, w: 17, h: 30 }, targetSm: { x: -22, y: 20 }, z: 6 },
  { portalOffset: { x: 42, y: 20 }, portalRotate: 5, target: { x: -26, y: 30, rotate: 5, scale: 0.85, w: 21, h: 24 }, targetSm: { x: 22, y: 16 }, z: 7 },
  { portalOffset: { x: -40, y: 30 }, portalRotate: -8, target: { x: 2, y: 30, rotate: -2, scale: 0.85, w: 19, h: 25 }, targetSm: { x: -22, y: 30 }, z: 8 },
  { portalOffset: { x: 40, y: 35 }, portalRotate: 8, target: { x: 32, y: 30, rotate: 4, scale: 0.75, w: 15, h: 19 }, targetSm: { x: 22, y: 30 }, z: 9 },
];

const SCATTER_START = 0.12;
const SCATTER_END = 0.85;
const PARALLAX_INTENSITY = 2.5;
const SPRING_CONFIG = { stiffness: 85, damping: 25, mass: 0.6 };
const PROGRESS_SPRING = { stiffness: 95, damping: 28, restDelta: 0.0001 };

function useResponsive() {
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)");
    const update = () => setIsSmall(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return {
    scale: isSmall ? 0.72 : null,
    small: isSmall,
    colX: isSmall ? 22 : null,
    card: isSmall ? { w: 40, h: 20 } : null,
  };
}

function usePointerParallax(active, enabled) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled) return undefined;
    if (!active) {
      rawX.set(0);
      rawY.set(0);
      return undefined;
    }

    const onMove = (event) => {
      rawX.set((event.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    const onLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [active, enabled, rawX, rawY]);

  return { x, y };
}

function GalleryCard({
  card,
  progress,
  reduceMotion,
  scaleMultiplier,
  isSmall,
  columnX,
  fixedCard,
  stackScale,
  pointer,
  index,
  total,
  isSpreadActive,
  onSelect,
}) {
  const { item, target } = card;
  const flat = reduceMotion === true;
  const portalRotate = flat ? 0 : card.portalRotate ?? 0;
  const portalOffset = card.portalOffset ?? { x: 0, y: 0 };
  const restScale = scaleMultiplier ?? target.scale ?? 1;
  const smallTarget = isSmall && card.targetSm ? card.targetSm : null;
  const endX = smallTarget
    ? (columnX != null ? Math.sign(smallTarget.x) * columnX : smallTarget.x)
    : target.x;
  const endY = smallTarget ? smallTarget.y : target.y;
  const endRotate = flat || isSmall ? 0 : target.rotate;
  const depthFactor = 0.5 + (index / (total - 1 || 1)) * 0.7;

  const translate = useTransform([progress, pointer.x, pointer.y], ([p, px, py]) => {
    const easedProgress = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
    const tx = portalOffset.x + (endX - portalOffset.x) * easedProgress;
    const ty = portalOffset.y + (endY - portalOffset.y) * easedProgress;
    const dx = tx - px * PARALLAX_INTENSITY * depthFactor * p;
    const dy = ty - py * PARALLAX_INTENSITY * depthFactor * p;
    return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`;
  });
  const rotate = useTransform(progress, [0, 1], [portalRotate, endRotate]);
  const scale = useTransform(progress, [0, 1], [stackScale, restScale]);
  const layoutTransition = reduceMotion === true
    ? { layout: { duration: 0 } }
    : { layout: { duration: 0.62, ease: [0.22, 1, 0.36, 1] } };

  return (
    <motion.button
      type="button"
      className="tokyo-split-gallery__card"
      style={{
        width: `${fixedCard ? fixedCard.w : target.w}vw`,
        height: `${fixedCard ? fixedCard.h : target.h}vh`,
        zIndex: card.z ?? 1,
        translate,
        rotate,
        scale,
      }}
      disabled={!isSpreadActive}
      aria-label={`Open photo: ${item.title || item.alt}`}
      onClick={() => onSelect(item)}
      whileHover={
        isSpreadActive && !isSmall && !flat
          ? { scale: restScale * 1.05, y: -10, zIndex: 100, transition: { type: "spring", stiffness: 300, damping: 20 } }
          : undefined
      }
    >
      <motion.span
        layoutId={`tokyo-photo-${item.src}`}
        transition={layoutTransition}
        className="tokyo-split-gallery__card-frame"
      >
        <span className="tokyo-split-gallery__card-sheen" />
        <OptimizedImage
          src={item.src}
          alt={item.alt ?? ""}
          draggable={false}
          loading="lazy"
          sizes="(max-width: 700px) 40vw, 24vw"
        />
      </motion.span>
    </motion.button>
  );
}

export default function TokyoSplitGallery({
  photos = [],
  scrollLabel = "Scroll to explore",
  beforeTitle = "Discover Tokyo",
  beforeAccent = "in motion.",
  beforeCopy = "Scroll to gather a city of endless directions into one frame.",
  afterTitle = "Choose your next",
  afterAccent = "Tokyo moment.",
  afterCopy = "Tap any photo to open it and find your next place to explore.",
}) {
  const wrapRef = useRef(null);
  const closeButtonRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scale: scaleMultiplier, small: isSmall, colX: columnX, card: fixedCard } = useResponsive();
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isSpreadActive, setIsSpreadActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);
  const progress = useTransform(
    smoothProgress,
    [0, SCATTER_START, SCATTER_END, 1],
    [0, 0, 1, 1],
  );

  useMotionValueEvent(progress, "change", (value) => {
    setIsSpreadActive((wasActive) => (wasActive ? value > 0.985 : value >= 0.985));
  });

  const pointer = usePointerParallax(isSpreadActive, reduceMotion !== true && !isSmall);
  const layoutTransition = reduceMotion === true
    ? { layout: { duration: 0 } }
    : { layout: { duration: 0.62, ease: [0.22, 1, 0.36, 1] } };
  const copyScale = useTransform(progress, [0.28, 0.88], [0.9, 1]);
  const beforeOpacity = useTransform(progress, [0.28, 0.48, 0.65, 0.75], [0, 1, 1, 0]);
  const beforeY = useTransform(progress, [0.28, 0.48], [20, 0]);
  const afterOpacity = useTransform(progress, [0.68, 0.78], [0, 1]);
  const afterY = useTransform(progress, [0.68, 0.78], [20, 0]);
  const hintOpacity = useTransform(progress, [0, SCATTER_START], [1, 0]);
  const cards = photos.slice(0, CARD_LAYOUT.length).map((item, index) => ({
    ...CARD_LAYOUT[index],
    item,
  }));

  useEffect(() => {
    if (!selectedPhoto) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelectedPhoto(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [selectedPhoto]);

  return (
    <>
      <section
        ref={wrapRef}
        id="tokyo-photo-experience"
        className="tokyo-split-gallery"
        aria-label="Tokyo photo experience"
        style={{ height: "380vh" }}
      >
        <div className="tokyo-split-gallery__stage">
          <div className="tokyo-split-gallery__glow" aria-hidden="true" />
          <motion.div
            className="tokyo-split-gallery__copy"
            style={{ scale: reduceMotion === true ? 1 : copyScale }}
            aria-live="polite"
          >
            <motion.div
              className="tokyo-split-gallery__copy-panel"
              style={{ opacity: beforeOpacity, y: beforeY }}
            >
              <h2>{beforeTitle} <span>{beforeAccent}</span></h2>
              <p>{beforeCopy}</p>
            </motion.div>
            <motion.div
              className="tokyo-split-gallery__copy-panel"
              style={{ opacity: afterOpacity, y: afterY }}
            >
              <h2>{afterTitle} <span>{afterAccent}</span></h2>
              <p>{afterCopy}</p>
            </motion.div>
          </motion.div>

          <div className="tokyo-split-gallery__cards" aria-label="Tokyo photographs">
            {cards.map((card, index) => (
              <GalleryCard
                key={`${card.item.src}-${index}`}
                card={card}
                progress={progress}
                reduceMotion={reduceMotion}
                scaleMultiplier={scaleMultiplier}
                isSmall={isSmall}
                columnX={columnX}
                fixedCard={fixedCard}
                stackScale={0.72}
                pointer={pointer}
                index={index}
                total={cards.length}
                isSpreadActive={isSpreadActive}
                onSelect={setSelectedPhoto}
              />
            ))}
          </div>

          <motion.div className="tokyo-split-gallery__hint" style={{ opacity: hintOpacity }} aria-hidden="true">
            <span>{scrollLabel}</span>
            <i><b /></i>
          </motion.div>
        </div>
      </section>

      {createPortal(
        <AnimatePresence>
          {selectedPhoto && (
            <motion.div
              className="tokyo-photo-viewer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tokyo-photo-viewer-title"
              onClick={() => setSelectedPhoto(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduceMotion === true ? { duration: 0 } : { duration: 0.25 }}
            >
              <button
                ref={closeButtonRef}
                type="button"
                className="tokyo-photo-viewer__close"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close photo"
              >
                ×
              </button>
              <figure
                className="tokyo-photo-viewer__figure"
                onClick={(event) => event.stopPropagation()}
              >
                <motion.div
                  layoutId={`tokyo-photo-${selectedPhoto.src}`}
                  className="tokyo-photo-viewer__image"
                  transition={layoutTransition}
                >
                  <OptimizedImage
                    src={selectedPhoto.src}
                    alt={selectedPhoto.alt ?? ""}
                    priority
                    sizes="100vw"
                  />
                </motion.div>
                <figcaption>
                  <strong id="tokyo-photo-viewer-title">{selectedPhoto.title || selectedPhoto.alt}</strong>
                  {selectedPhoto.location && <span className="tokyo-photo-viewer__location">{selectedPhoto.location}</span>}
                  {selectedPhoto.details && <p className="tokyo-photo-viewer__details">{selectedPhoto.details}</p>}
                  {selectedPhoto.credit && selectedPhoto.creditUrl && (
                    <a
                      className="tokyo-photo-viewer__credit"
                      href={selectedPhoto.creditUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {selectedPhoto.credit}
                    </a>
                  )}
                  {selectedPhoto.address && (
                    <a
                      className="tokyo-photo-viewer__address"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPhoto.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{selectedPhoto.address}</span>
                      <b aria-hidden="true">↗</b>
                    </a>
                  )}
                </figcaption>
              </figure>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
