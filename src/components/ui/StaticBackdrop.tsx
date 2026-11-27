/**
 * Shown when WebGL is unavailable: a still, warmly lit backdrop. All content
 * (menu, hours, contact) is real HTML so the site stays fully usable.
 */
export function StaticBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-charcoal">
      <div
        className="hearth-glow absolute bottom-[-30vh] left-1/2 h-[90vh] w-[120vw] -translate-x-1/2 rounded-[50%] opacity-90"
        style={{
          background:
            "radial-gradient(closest-side, rgba(255,120,50,0.38), rgba(184,115,51,0.14) 45%, rgba(12,10,9,0) 75%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 80% at 50% 0%, rgba(12,10,9,0) 30%, #0c0a09 85%)" }}
      />
    </div>
  );
}
