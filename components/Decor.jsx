// Refined luxury decorative elements for ZIA TRENDS.
// Pure white, metallic gold (#D5A64A), and subtle burgundy-maroon (#871C45) accents.

/** Minimal gold diamond divider used under editorial headings. */
export function LotusDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-14 sm:w-20 bg-gradient-to-r from-transparent to-[#D5A64A]" />
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1L10.2 5.8L15 8L10.2 10.2L8 15L5.8 10.2L1 8L5.8 5.8L8 1Z" fill="#D5A64A" fillOpacity="0.9" />
      </svg>
      <span className="h-px w-14 sm:w-20 bg-gradient-to-l from-transparent to-[#D5A64A]" />
    </div>
  );
}

/** Kept as no-op exports so any existing imports continue working cleanly without colored waves/petals. */
export function BlossomBranch() {
  return null;
}

export function SilkWaves() {
  return null;
}

export function FallingPetals() {
  return null;
}
