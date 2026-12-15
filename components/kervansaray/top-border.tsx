/** Repeating eight-pointed stars (no meander / hooked-cross motifs). */
export function KervansarayTopBorder() {
  const pattern = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="12" viewBox="0 0 28 12">
  <polygon points="14,1 16.2,4.8 20.5,4.2 17.8,7.5 19,11.5 14,9.5 9,11.5 10.2,7.5 7.5,4.2 11.8,4.8" fill="none" stroke="#B4532A" stroke-width="1" stroke-linejoin="round"/>
</svg>`
  )

  return (
    <div
      className="h-2.5 w-full opacity-85"
      style={{
        backgroundImage: `url("data:image/svg+xml,${pattern}")`,
        backgroundSize: '28px 12px',
        backgroundRepeat: 'repeat-x',
      }}
      aria-hidden
    />
  )
}