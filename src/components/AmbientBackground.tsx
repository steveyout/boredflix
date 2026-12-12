import { usePalette } from '../lib/hooks';

/** Smoky ambient backdrop whose palette follows the active artwork. */
export default function AmbientBackground() {
  const [a, b, c] = usePalette();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0b0d12]">
      <div className="v3-blobs absolute inset-0">
        <span style={{ backgroundColor: a, left: 0, top: 0 }} />
        <span style={{ backgroundColor: b, left: 0, top: 0 }} />
        <span style={{ backgroundColor: c, left: 0, top: 0 }} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.55)_100%)]" />
      <div className="absolute inset-0 opacity-[0.06] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
    </div>
  );
}
