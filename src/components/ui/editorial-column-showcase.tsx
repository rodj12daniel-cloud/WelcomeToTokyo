import * as React from "react";
import { useReducedMotion } from "motion/react";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface ShowcaseSection {
  id: string;
  labelTop: string;
  labelBottom: string;
  description: string;
  backgroundImage: string;
  thumbnailImage: string;
  objectPosition?: string;
}

export interface EditorialColumnShowcaseProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  brandName?: string;
  taglineTop?: string;
  taglineBottom?: string;
  headlineTop?: string;
  headlineBottom?: string;
  ctaLabel?: string;
  scrollHintLabel?: string;
  sections?: ShowcaseSection[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  showCustomCursor?: boolean;
  theme?: "auto" | "light" | "dark";
}

export const DEFAULT_SHOWCASE_SECTIONS: ShowcaseSection[] = [
  {
    id: "places",
    labelTop: "FIND",
    labelBottom: "PLACES",
    description:
      "Explore Tokyo's neighborhoods, landmarks, gardens and the places that make every visit different.",
    backgroundImage: "/images/tokyo/shibuya-crossing.jpeg",
    thumbnailImage: "/images/tokyo/shibuya-crossing.jpeg",
  },
  {
    id: "culture",
    labelTop: "EXPERIENCE",
    labelBottom: "CULTURE",
    description:
      "Discover temples, shrines, local traditions and quieter corners alongside the city's bright streets.",
    backgroundImage: "/images/tokyo/senso-ji.jpeg",
    thumbnailImage: "/images/tokyo/senso-ji.jpeg",
  },
  {
    id: "getting-around",
    labelTop: "GET",
    labelBottom: "AROUND",
    description:
      "Use the Tokyo train guide to understand railway lines, stations, transfers and airport connections.",
    backgroundImage: "/images/tokyo/tokyo-skytree.jpeg",
    thumbnailImage: "/images/tokyo/tokyo-skytree.jpeg",
  },
  {
    id: "day-trips",
    labelTop: "GO",
    labelBottom: "FURTHER",
    description:
      "Plan a day beyond the city, from the lakeside views of Kawaguchiko to nearby coastal escapes.",
    backgroundImage: "/images/tokyo/mt-fuji.jpeg",
    thumbnailImage: "/images/tokyo/mt-fuji.jpeg",
  },
];

function DiagonalArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 3.5L12.5 12.5M12.5 12.5V5.2M12.5 12.5H5.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

export const EditorialColumnShowcase = React.forwardRef<
  HTMLElement,
  EditorialColumnShowcaseProps
>(function EditorialColumnShowcase(
  {
    brandName = "TOKYO",
    taglineTop = "A city of",
    taglineBottom = "many sides",
    headlineTop = "FIND YOUR",
    headlineBottom = "TOKYO MOMENT",
    ctaLabel = "EXPLORE TOKYO",
    scrollHintLabel = "Next story",
    sections = DEFAULT_SHOWCASE_SECTIONS,
    activeId: controlledActiveId,
    defaultActiveId = null,
    onActiveChange,
    showCustomCursor = true,
    theme = "dark",
    className,
    ...rest
  },
  forwardedRef,
) {
  const prefersReducedMotion = useReducedMotion();
  const rawId = React.useId();
  const scopeId = React.useMemo(() => rawId.replace(/:/g, ""), [rawId]);
  const [mounted, setMounted] = React.useState(false);
  const [uncontrolledActiveId, setUncontrolledActiveId] =
    React.useState<string | null>(defaultActiveId);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [leavingId, setLeavingId] = React.useState<string | null>(null);
  const [cursorPos, setCursorPos] = React.useState({
    x: -100,
    y: -100,
    visible: false,
  });
  const [cursorPressed, setCursorPressed] = React.useState(false);
  const stageRef = React.useRef<HTMLElement | null>(null);
  const leaveTimerRef = React.useRef<number | null>(null);

  const setMergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      stageRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const activeId =
    controlledActiveId !== undefined
      ? controlledActiveId
      : uncontrolledActiveId;
  const updateActiveId = React.useCallback(
    (nextId: string | null) => {
      if (controlledActiveId === undefined) setUncontrolledActiveId(nextId);
      onActiveChange?.(nextId);
    },
    [controlledActiveId, onActiveChange],
  );

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  React.useEffect(
    () => () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    },
    [],
  );

  const safeSections = sections.length ? sections : DEFAULT_SHOWCASE_SECTIONS;
  const colCount = safeSections.length;
  const activeIndex = safeSections.findIndex((section) => section.id === activeId);
  const activeSection = activeIndex >= 0 ? safeSections[activeIndex] : null;
  const isExpanded = activeSection !== null;
  const getNextSectionId = React.useCallback(
    (index: number) => safeSections[(index + 1) % colCount].id,
    [safeSections, colCount],
  );

  const handleColumnEnter = React.useCallback(
    (id: string) => {
      if (isExpanded) return;
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      if (hoveredId && hoveredId !== id) {
        setLeavingId(hoveredId);
        leaveTimerRef.current = window.setTimeout(
          () => setLeavingId(null),
          620,
        );
      }
      setHoveredId(id);
    },
    [isExpanded, hoveredId],
  );
  const handleGridLeave = React.useCallback(() => {
    if (isExpanded) return;
    if (hoveredId) {
      setLeavingId(hoveredId);
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      leaveTimerRef.current = window.setTimeout(
        () => setLeavingId(null),
        620,
      );
    }
    setHoveredId(null);
  }, [isExpanded, hoveredId]);
  const handleSelectSection = React.useCallback(
    (id: string) => {
      updateActiveId(id);
      setHoveredId(id);
      setLeavingId(null);
    },
    [updateActiveId],
  );
  const handleCollapse = React.useCallback(
    () => updateActiveId(null),
    [updateActiveId],
  );
  const handleExploreClick = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      handleSelectSection(
        activeSection ? getNextSectionId(activeIndex) : safeSections[0].id,
      );
    },
    [
      activeSection,
      activeIndex,
      safeSections,
      handleSelectSection,
      getNextSectionId,
    ],
  );
  const handleNextStory = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      if (activeIndex >= 0) {
        handleSelectSection(getNextSectionId(activeIndex));
      }
    },
    [activeIndex, handleSelectSection, getNextSectionId],
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isExpanded) return;
      if (event.key === "Escape") updateActiveId(null);
      else if (event.key === "ArrowRight") {
        handleSelectSection(getNextSectionId(activeIndex));
      } else if (event.key === "ArrowLeft") {
        const previousIndex = (activeIndex + colCount - 1) % colCount;
        handleSelectSection(safeSections[previousIndex].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isExpanded,
    activeIndex,
    colCount,
    safeSections,
    updateActiveId,
    handleSelectSection,
    getNextSectionId,
  ]);
  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (
        !showCustomCursor ||
        event.pointerType !== "mouse" ||
        !stageRef.current
      ) {
        return;
      }
      const rect = stageRef.current.getBoundingClientRect();
      setCursorPos({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        visible: true,
      });
    },
    [showCustomCursor],
  );
  const handlePointerLeave = React.useCallback(() => {
    setCursorPos((previous) => ({ ...previous, visible: false }));
    setCursorPressed(false);
    handleGridLeave();
  }, [handleGridLeave]);

  const getClipPath = (index: number, id: string): string => {
    const colWidth = 100 / colCount;
    const leftPct = index * colWidth;
    const rightPct = (colCount - 1 - index) * colWidth;
    if (activeId === id) return "inset(0% 0% 0% 0%)";
    if (activeId) return `inset(100% ${rightPct}% 0% ${leftPct}%)`;
    if (hoveredId === id) return `inset(0% ${rightPct}% 0% ${leftPct}%)`;
    if (leavingId === id) return `inset(0% ${rightPct}% 100% ${leftPct}%)`;
    return `inset(100% ${rightPct}% 0% ${leftPct}%)`;
  };
  const themeSurfaceClasses =
    theme === "dark"
      ? "bg-zinc-950 text-zinc-50"
      : theme === "light"
        ? "bg-white text-zinc-950"
        : "bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50";
  const dividerClasses =
    theme === "dark"
      ? "bg-zinc-800"
      : theme === "light"
        ? "bg-zinc-200"
        : "bg-zinc-200 dark:bg-zinc-800";
  const pillIdleClasses =
    theme === "dark"
      ? "border-zinc-300 text-zinc-50 hover:bg-zinc-50 hover:border-zinc-50 hover:text-zinc-950"
      : theme === "light"
        ? "border-zinc-800 text-zinc-950 hover:bg-zinc-950 hover:border-zinc-950 hover:text-white"
        : "border-zinc-800 text-zinc-950 hover:bg-zinc-950 hover:border-zinc-950 hover:text-white dark:border-zinc-300 dark:text-zinc-50 dark:hover:bg-zinc-50 dark:hover:border-zinc-50 dark:hover:text-zinc-950";
  const titleIdleClasses =
    theme === "dark"
      ? "text-zinc-100"
      : theme === "light"
        ? "text-zinc-950"
        : "text-zinc-950 dark:text-zinc-100";
  const cursorColorClasses =
    theme === "dark"
      ? "text-zinc-100"
      : theme === "light"
        ? "text-zinc-950"
        : "text-zinc-950 dark:text-zinc-100";
  const duration = prefersReducedMotion ? "0.01ms" : undefined;

  return (
    <section
      ref={setMergedRef}
      data-scope={scopeId}
      className={cn(
        "relative w-full aspect-[648/407] overflow-hidden select-none",
        themeSurfaceClasses,
        showCustomCursor && "md:cursor-none",
        className,
      )}
      style={{
        containerType: "inline-size",
        fontFamily:
          "'Jost', 'Plus Jakarta Sans', 'Futura', 'Century Gothic', -apple-system, sans-serif",
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={() => setCursorPressed(true)}
      onPointerUp={() => setCursorPressed(false)}
      aria-label={`${brandName} interactive Tokyo guide`}
      {...rest}
    >
      {safeSections.map((section, index) => {
        const isActive = activeId === section.id;
        const isHovered = !isExpanded && hoveredId === section.id;
        return (
          <div
            key={section.id}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 overflow-hidden will-change-[clip-path]",
              isActive ? "z-[3]" : isHovered ? "z-[2]" : "z-[1]",
            )}
            style={{
              clipPath: getClipPath(index, section.id),
              transition: `clip-path ${duration ?? "720ms"} cubic-bezier(0.76, 0, 0.24, 1)`,
            }}
          >
            <img
              src={section.backgroundImage}
              alt=""
              className="block h-full w-full object-cover"
              style={{
                objectPosition: section.objectPosition ?? "center center",
                transform: isActive ? "scale(1)" : "scale(1.03)",
                transition: `transform ${duration ?? "900ms"} cubic-bezier(0.22, 1, 0.36, 1)`,
              }}
            />
          </div>
        );
      })}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4]"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,16,14,0.22) 0%, rgba(16,16,14,0.06) 45%, rgba(16,16,14,0.42) 100%)",
          opacity: isExpanded ? 1 : 0,
          transition: `opacity ${duration ?? "550ms"} ease`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          opacity: isExpanded ? 0 : 1,
          transition: `opacity ${duration ?? "420ms"} ease`,
        }}
      >
        {safeSections.slice(1).map((section, index) => (
          <div
            key={section.id}
            aria-hidden="true"
            className={cn("absolute top-0 bottom-0 w-px", dividerClasses)}
            style={{ left: `${((index + 1) * 100) / colCount}%` }}
          />
        ))}
      </div>

      {!isExpanded && (
        <div
          className="absolute inset-0 z-[10] grid"
          style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
          role="list"
        >
          {safeSections.map((section) => (
            <button
              key={section.id}
              type="button"
              onMouseEnter={() => handleColumnEnter(section.id)}
              onFocus={() => handleColumnEnter(section.id)}
              onClick={() => handleSelectSection(section.id)}
              aria-label={`${section.labelTop} ${section.labelBottom}`}
              className="relative h-full w-full cursor-inherit border-0 bg-transparent text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-100"
            />
          ))}
        </div>
      )}
      {isExpanded && (
        <button
          type="button"
          onClick={handleCollapse}
          aria-label="Return to the Tokyo guide overview"
          className="absolute inset-0 z-[18] cursor-inherit border-0 bg-transparent p-0"
        />
      )}

      <header
        className={cn(
          "pointer-events-none absolute inset-0 z-[20] transition-colors duration-500",
          isExpanded && "text-white",
        )}
      >
        <button
          type="button"
          onClick={handleCollapse}
          aria-label={`${brandName} overview`}
          className="pointer-events-auto absolute inline-flex cursor-inherit items-center border-0 bg-transparent p-0 text-current"
          style={{
            left: "2.78%",
            top: "14.5%",
            gap: "0.72cqw",
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(6px)",
            transition: `opacity ${duration ?? "600ms"} ease 80ms, transform ${duration ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 80ms`,
          }}
        >
          <span
            aria-hidden="true"
            className="grid size-[2.15cqw] shrink-0 place-items-center rounded-full border border-current text-[1.25cqw] leading-none"
          >
            T
          </span>
          <span
            style={{
              fontSize: "1.46cqw",
              fontWeight: 500,
              letterSpacing: "-0.005em",
              lineHeight: 1,
            }}
          >
            {brandName}
          </span>
        </button>
        <p
          className="absolute m-0"
          style={{
            left: "27.01%",
            top: "14.5%",
            fontSize: "1.32cqw",
            fontWeight: 400,
            lineHeight: 1.28,
            letterSpacing: "-0.005em",
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(6px)",
            transition: `opacity ${duration ?? "600ms"} ease 140ms, transform ${duration ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 140ms`,
          }}
        >
          {taglineTop}
          <br />
          {taglineBottom}
        </p>
        <div className="absolute" style={{ left: "52.78%", top: "17%", width: "44%" }}>
          <h2
            className="m-0 uppercase"
            style={{
              fontSize: "3.92cqw",
              fontWeight: 400,
              lineHeight: 1.15,
              letterSpacing: "0.015em",
            }}
          >
            <span className="block overflow-hidden">
              <span
                className="block"
                style={{
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0)" : "translateY(24%)",
                  transition: `opacity ${duration ?? "700ms"} ease 120ms, transform ${duration ?? "750ms"} cubic-bezier(0.22, 1, 0.36, 1) 120ms`,
                }}
              >
                {headlineTop}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                className="block"
                style={{
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0)" : "translateY(24%)",
                  transition: `opacity ${duration ?? "700ms"} ease 240ms, transform ${duration ?? "750ms"} cubic-bezier(0.22, 1, 0.36, 1) 240ms`,
                }}
              >
                {headlineBottom}
              </span>
            </span>
          </h2>
        </div>
        <button
          type="button"
          onClick={handleExploreClick}
          className={cn(
            "pointer-events-auto absolute inline-flex cursor-inherit items-center justify-center whitespace-nowrap rounded-full border uppercase transition-colors duration-300",
            isExpanded
              ? "border-white bg-white text-zinc-950 hover:border-zinc-200 hover:bg-zinc-200"
              : cn("bg-transparent", pillIdleClasses),
          )}
          style={{
            left: "52.62%",
            top: "35.5%",
            height: "2.95cqw",
            minWidth: "14.55cqw",
            padding: "0 1.45cqw",
            fontSize: "0.98cqw",
            fontWeight: 400,
            letterSpacing: "0.035em",
            opacity: mounted ? 1 : 0,
            transform: mounted ? "scaleX(1)" : "scaleX(0.45)",
            transformOrigin: "left center",
            transition: `background-color 350ms ease, border-color 350ms ease, color 350ms ease, opacity ${duration ?? "550ms"} ease 320ms, transform ${duration ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 320ms`,
          }}
        >
          {ctaLabel}
        </button>
      </header>

      <div
        className="pointer-events-none absolute inset-0 z-[15]"
        aria-hidden={isExpanded}
      >
        {safeSections.map((section, index) => (
          <div
            key={section.id}
            className={cn("absolute uppercase", titleIdleClasses)}
            style={{
              left: `${(index * 100) / colCount + 2.78}%`,
              bottom: "6.14%",
              fontSize: "2.68cqw",
              fontWeight: 400,
              lineHeight: 1.18,
              letterSpacing: "0.012em",
              opacity: mounted && !isExpanded ? 1 : 0,
              transform:
                mounted && !isExpanded ? "translateY(0)" : "translateY(14px)",
              transition: `opacity ${duration ?? "500ms"} ease ${isExpanded ? 0 : 180 + index * 70}ms, transform ${duration ?? "620ms"} cubic-bezier(0.22, 1, 0.36, 1) ${isExpanded ? 0 : 180 + index * 70}ms`,
            }}
          >
            <div>{section.labelTop}</div>
            <div>{section.labelBottom}</div>
          </div>
        ))}
      </div>
      <div
        aria-live="polite"
        className="pointer-events-none absolute z-[22] uppercase text-white"
        style={{
          left: "2.78%",
          bottom: "6.14%",
          fontSize: "3.02cqw",
          fontWeight: 400,
          lineHeight: 1.15,
          letterSpacing: "0.012em",
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(16px)",
          transition: `opacity ${duration ?? "550ms"} ease 160ms, transform ${duration ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 160ms`,
        }}
      >
        {activeSection && (
          <>
            <div>{activeSection.labelTop}</div>
            <div>{activeSection.labelBottom}</div>
          </>
        )}
      </div>
      <p
        className="pointer-events-none absolute z-[22] m-0 text-white/95"
        style={{
          left: "52.1%",
          bottom: "6.4%",
          width: "24.5%",
          fontSize: "1.24cqw",
          fontWeight: 300,
          lineHeight: 1.45,
          letterSpacing: "0.005em",
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(14px)",
          transition: `opacity ${duration ?? "550ms"} ease 220ms, transform ${duration ?? "650ms"} cubic-bezier(0.22, 1, 0.36, 1) 220ms`,
        }}
      >
        {activeSection?.description ?? ""}
      </p>
      <button
        type="button"
        onClick={handleNextStory}
        tabIndex={isExpanded ? 0 : -1}
        aria-label={
          activeSection
            ? `Next story: ${safeSections[(activeIndex + 1) % colCount].labelTop} ${safeSections[(activeIndex + 1) % colCount].labelBottom}`
            : "Next story"
        }
        className={cn(
          "group absolute z-[25] cursor-inherit rounded-full border-0 bg-transparent p-0",
          isExpanded ? "pointer-events-auto" : "pointer-events-none",
        )}
        style={{
          left: "69.5%",
          top: "39.2%",
          width: "17.8cqw",
          height: "17.8cqw",
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "scale(1)" : "scale(0.76)",
          transition: `opacity ${duration ?? "520ms"} ease 180ms, transform ${duration ?? "680ms"} cubic-bezier(0.22, 1, 0.36, 1) 180ms`,
        }}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-zinc-100 shadow-[0_12px_32px_rgba(0,0,0,0.22)]">
          {activeSection && (
            <img
              src={activeSection.thumbnailImage}
              alt=""
              className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
        </div>
        <span
          aria-hidden="true"
          className="absolute right-[1%] bottom-[2%] flex items-center justify-center rounded-full bg-white text-zinc-950 shadow-md transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:scale-105"
          style={{ width: "4.35cqw", height: "4.35cqw" }}
        >
          <DiagonalArrowIcon className="h-[1.55cqw] w-[1.55cqw]" />
        </span>
      </button>
      <button
        type="button"
        onClick={handleNextStory}
        tabIndex={isExpanded ? 0 : -1}
        className={cn(
          "group absolute z-[25] inline-flex cursor-inherit items-center border-0 bg-transparent p-0 text-white/95",
          isExpanded ? "pointer-events-auto" : "pointer-events-none",
        )}
        style={{
          right: "2.78%",
          bottom: "6.4%",
          gap: "0.45cqw",
          fontSize: "1.24cqw",
          fontWeight: 400,
          letterSpacing: "0.005em",
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? "translateY(0)" : "translateY(10px)",
          transition: `opacity ${duration ?? "500ms"} ease 260ms, transform ${duration ?? "600ms"} cubic-bezier(0.22, 1, 0.36, 1) 260ms`,
        }}
      >
        <span>{scrollHintLabel}</span>
        <DiagonalArrowIcon className="h-[1.05cqw] w-[1.05cqw] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
      </button>

      {showCustomCursor && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-[50] hidden will-change-transform md:block",
            isExpanded ? "text-zinc-950" : cursorColorClasses,
          )}
          style={{
            width: "2.95cqw",
            height: "2.95cqw",
            opacity: cursorPos.visible ? 1 : 0,
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
            transition: "opacity 180ms ease",
          }}
        >
          <div
            className="h-full w-full"
            style={{
              transform: cursorPressed
                ? "scale(0.84) rotate(60deg)"
                : hoveredId || isExpanded
                  ? "scale(1.04) rotate(30deg)"
                  : "scale(1) rotate(0deg)",
              transition: `transform ${duration ?? "280ms"} cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <svg
              viewBox="0 0 28 28"
              fill="currentColor"
              className="h-full w-full"
              aria-hidden="true"
            >
              <path d="M12.1 2.5h3.8v23h-3.8z" />
              <path d="m2.8 7.1 3.3-1.9 11.5 19.9-3.3 1.9z" />
              <path d="m2.8 20.9 11.5-19.9 3.3 1.9L6.1 22.8z" />
            </svg>
          </div>
        </div>
      )}
    </section>
  );
});

export const component = EditorialColumnShowcase;
export const Component = EditorialColumnShowcase;
export default EditorialColumnShowcase;
