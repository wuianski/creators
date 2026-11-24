export default function Triangle({ direction = "up", className = "" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 25 18"
      className={`h-[0.78em] w-[1.08em] fill-current ${direction === "down" ? "rotate-180" : ""} ${className}`}
    >
      <path d="M12.5 0 25 18H0z" />
    </svg>
  );
}
