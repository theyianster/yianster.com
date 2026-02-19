"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type HighlightState = {
  visible: boolean;
  top: number;
  height: number;
};

export function MorphTable({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLTableRowElement | null>(null);
  const [highlight, setHighlight] = useState<HighlightState>({
    visible: false,
    top: 0,
    height: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const setFromRow = (row: HTMLTableRowElement) => {
      const containerRect = container.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      activeRowRef.current = row;
      setHighlight({
        visible: true,
        top: rowRect.top - containerRect.top + container.scrollTop,
        height: rowRect.height,
      });
    };

    const onHover = (event: Event) => {
      const target = event.target as HTMLElement | null;
      const row = target?.closest('tbody tr[data-hover-row="true"]');
      if (!row || !(row instanceof HTMLTableRowElement)) return;
      setFromRow(row);
    };

    const onLeave = () => {
      activeRowRef.current = null;
      setHighlight((prev) => ({ ...prev, visible: false }));
    };

    const onResize = () => {
      if (activeRowRef.current) setFromRow(activeRowRef.current);
    };

    container.addEventListener("mouseover", onHover);
    container.addEventListener("focusin", onHover);
    container.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", onResize);

    return () => {
      container.removeEventListener("mouseover", onHover);
      container.removeEventListener("focusin", onHover);
      container.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [children]);

  return (
    <div ref={containerRef} className={`morph-table relative ${className}`}>
      <div
        className={`pointer-events-none absolute left-0 right-0 z-0 rounded-sm bg-muted/70 transition-[transform,height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${highlight.visible ? "opacity-100" : "opacity-0"}`}
        style={{
          transform: `translateY(${highlight.top}px)`,
          height: `${highlight.height}px`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
