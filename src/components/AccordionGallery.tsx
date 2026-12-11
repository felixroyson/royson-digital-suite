import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import "./AccordionGallery.css";

export interface AccordionGalleryItem {
  image: string;
  label: string;
  alt?: string;
  link?: string;
  badge?: string;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onActiveChange?: (index: number) => void;
  onItemActivate?: (index: number) => void;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: "horizontal" | "vertical";
  duration?: number;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: "hover" | "click";
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
}

export default function AccordionGallery({
  items,
  activeIndex,
  defaultIndex = 0,
  onActiveChange,
  onItemActivate,
  accentColor = "var(--accent)",
  overlayColor = "#050807",
  textColor = "#f5f7f5",
  height = 420,
  gap = 10,
  radius = 14,
  expandRatio = 0.56,
  orientation = "horizontal",
  duration = 0.55,
  parallax = 0.45,
  tilt = 7,
  stagger = 0.05,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className = "",
}: AccordionGalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [internalActive, setInternalActive] = useState(() =>
    Math.min(Math.max(defaultIndex, 0), Math.max(0, items.length - 1)),
  );
  const [mediaSize, setMediaSize] = useState(380);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const count = items.length;
  const active =
    activeIndex !== undefined
      ? Math.min(Math.max(activeIndex, 0), Math.max(0, count - 1))
      : Math.min(Math.max(internalActive, 0), Math.max(0, count - 1));
  const vertical = orientation === "vertical";
  const effectiveExpandRatio = count <= 1 ? 1 : count === 2 ? 0.72 : count === 3 ? 0.62 : expandRatio;
  const effectiveTilt = count <= 1 ? 0 : count === 2 ? Math.min(tilt, 4) : tilt;

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * Math.max(0, count - 1), 160);
      const next = Math.max(200, usable * Math.min(Math.max(effectiveExpandRatio, 0.25), 0.96) * 1.12);
      setMediaSize(Math.round(next));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gap, count, effectiveExpandRatio, vertical]);

  const selectIndex = (idx: number) => {
    const safe = ((idx % Math.max(1, count)) + Math.max(1, count)) % Math.max(1, count);
    if (activeIndex === undefined) setInternalActive(safe);
    onActiveChange?.(safe);
  };

  const r = Math.min(Math.max(effectiveExpandRatio, 0.25), 0.96);
  const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;

  const handleEnter = (i: number) => {
    if (trigger === "hover") selectIndex(i);
  };

  const handleClick = (i: number, e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    if (i !== active) {
      selectIndex(i);
    } else {
      onItemActivate?.(i);
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      selectIndex((i + 1) % count);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      selectIndex((i - 1 + count) % count);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (i !== active) selectIndex(i);
      else onItemActivate?.(i);
    }
  };

  const rootStyle = {
    "--ag-accent": accentColor,
    "--ag-overlay": overlayColor,
    "--ag-text": textColor,
    "--ag-gap": `${gap}px`,
    "--ag-radius": `${radius}px`,
    "--ag-media-size": `${mediaSize}px`,
    "--ag-dur": prefersReduced ? "0s" : `${duration}s`,
    "--ag-stagger": prefersReduced ? "0s" : `${Math.round(stagger * 1000)}ms`,
    height: vertical ? `${Math.round(height * 1.5)}px` : `${height}px`,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`accordion-gallery${vertical ? " accordion-gallery--vertical" : ""}${className ? ` ${className}` : ""}`}
      style={rootStyle}
      role="list"
      aria-label="Project accordion gallery"
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const rot = prefersReduced ? 0 : isActive ? 0 : i < active ? effectiveTilt : -effectiveTilt;
        const drift = Math.max(-1.5, Math.min(1.5, active - i));
        const shift = drift * parallax * mediaSize * 0.06;
        const gray = grayscale ? (isActive ? 0 : 0.85) : 0;

        const panelStyle: CSSProperties = {
          flexGrow: isActive ? grow : 1,
          borderRadius: `${radius}px`,
          transform: rot === 0 ? "none" : vertical ? `rotateX(${-rot}deg)` : `rotateY(${rot}deg)`,
        };

        const mediaStyle = {
          transform: vertical
            ? `translate(-50%, -50%) translate3d(0, ${isActive ? 0 : shift}px, 0)`
            : `translate(-50%, -50%) translate3d(${isActive ? 0 : shift}px, 0, 0)`,
          filter: `grayscale(${gray})`,
          "--ag-dim": isActive ? 0.08 : 0.45,
        } as CSSProperties;

        return (
          <div
            key={`${item.label}-${i}`}
            className={`ag-panel${isActive ? " ag-panel--active" : ""}`}
            style={panelStyle}
            onClick={(e) => handleClick(i, e)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={() => selectIndex(i)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? "true" : undefined}
            aria-label={item.label}
          >
            <span className="ag-panel__frame">
              <span className="ag-panel__media" style={mediaStyle}>
                <img src={item.image} alt={item.alt || item.label} draggable={false} />
              </span>
              <span className="ag-panel__overlay" aria-hidden="true" />
            </span>

            <span className="ag-panel__index" aria-hidden="true">
              0{i + 1}
            </span>

            {showLabels && (
              <span className="ag-panel__label" aria-hidden="true">
                <span className="ag-panel__bar" />
                <span className="ag-panel__text">{item.label}</span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
