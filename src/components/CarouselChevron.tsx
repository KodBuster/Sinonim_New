export function CarouselChevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d={dir === "prev" ? "M14 2 6 10l8 8" : "M6 2l8 8-8 8"} stroke="currentColor" />
    </svg>
  );
}
