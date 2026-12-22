/** The character for rice, eight strokes from one center. It is Kome's logo and this site's emblem. */
export const markPath = "M16 1v30M1 14h30M6 4l4.5 6.5M26 4l-4.5 6.5M15 14Q10 23 3 27M17 14q5 9 12 13"

export default function Mark({ className, ...rest }: { className?: string } & Record<`data-${string}`, unknown>) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...rest}>
      <path fill="none" stroke="currentColor" strokeWidth="4" d={markPath} />
    </svg>
  )
}
