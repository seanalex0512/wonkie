"use client";

// Hand-painted style ice cream cart. Pure SVG + a couple of turbulence filters
// for the watercolour edge / paper grain. Not 3D, loads instantly on phones.

const INK = "#5b3a2e";
const PINK = "#ff9ec7";
const PINK_SOFT = "#ffd1e4";
const CREAM = "#fff4e6";
const WOOD = "#c9976a";

function Sparkle({ x, y, delay = 0 }) {
  return (
    <path
      className="wc-spark"
      style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}
      d={`M${x} ${y - 9} Q${x + 1.5} ${y - 1.5} ${x + 9} ${y} Q${x + 1.5} ${y + 1.5} ${x} ${y + 9} Q${x - 1.5} ${y + 1.5} ${x - 9} ${y} Q${x - 1.5} ${y - 1.5} ${x} ${y - 9}Z`}
      fill="#ffd54a"
      stroke="#e8a800"
      strokeWidth="0.8"
    />
  );
}

function Tub({ cx, baseY, scale = 1, tub, index }) {
  const filled = tub && tub.name;
  const colour = filled ? tub.colour : "none";
  return (
    <g transform={`translate(${cx} ${baseY}) scale(${scale})`}>
      {/* tub body */}
      <path d="M-20 -34 L20 -34 L17 0 L-17 0 Z" fill="#fffdf8" stroke="#d9c4ad" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-19 -24 L19 -24 L18 -17 L-18 -17 Z" fill={PINK} opacity="0.55" />
      {/* scoop */}
      {filled ? (
        <g className="wc-scoop" style={{ animationDelay: `${(index % 5) * 0.05}s` }}>
          <path d="M-21 -34 Q-22 -62 0 -62 Q22 -62 21 -34 Q0 -28 -21 -34Z" fill={colour} stroke="rgba(0,0,0,0.18)" strokeWidth="1.2" style={{ transition: "fill 0.35s ease" }} />
          <ellipse cx="-7" cy="-52" rx="6" ry="3.4" fill="#fff" opacity="0.35" />
        </g>
      ) : (
        <g>
          <path d="M-21 -34 Q-22 -62 0 -62 Q22 -62 21 -34 Q0 -28 -21 -34Z" fill="rgba(255,255,255,0.4)" stroke={PINK} strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="0" y="-41" textAnchor="middle" fontSize="16" fill={PINK} fontFamily="Georgia, serif" fontStyle="italic">?</text>
        </g>
      )}
      {tub && tub.tbc && (
        <text x="0" y="-41" textAnchor="middle" fontSize="15" fill="#fff" fontFamily="Georgia, serif" fontStyle="italic">?</text>
      )}
    </g>
  );
}

function layoutTubs(n) {
  // returns [{cx, baseY, scale, i}] drawn back row first
  if (n === 0) return [];
  const counterY = 262;
  if (n <= 5) {
    const spacing = Math.min(52, 210 / n);
    const start = 200 - (spacing * (n - 1)) / 2;
    return Array.from({ length: n }, (_, i) => ({ cx: start + i * spacing, baseY: counterY, scale: 1, i }));
  }
  const back = Math.ceil(n / 2);
  const front = n - back;
  const out = [];
  const sp = (count) => Math.min(48, 220 / count);
  const sb = sp(back);
  const startB = 200 - (sb * (back - 1)) / 2;
  for (let i = 0; i < back; i++) out.push({ cx: startB + i * sb, baseY: counterY - 22, scale: 0.88, i });
  const sf = sp(front);
  const startF = 200 - (sf * (front - 1)) / 2;
  for (let i = 0; i < front; i++) out.push({ cx: startF + i * sf, baseY: counterY, scale: 0.94, i: back + i });
  return out;
}

function Canopy({ open }) {
  const cx = 200;
  const wedges = [];
  for (let k = 0; k < 6; k++) {
    const x0 = 50 + 50 * k;
    const x1 = x0 + 50;
    const lc = cx + (x0 - cx) * 0.9;
    const rc = cx + (x1 - cx) * 0.9;
    const d = `M${cx} 58 Q${lc} 68 ${x0} 130 Q${(x0 + x1) / 2} 148 ${x1} 130 Q${rc} 68 ${cx} 58Z`;
    wedges.push(<path key={k} d={d} fill={k % 2 === 0 ? PINK : CREAM} stroke="#e58bb2" strokeWidth="1.2" strokeLinejoin="round" />);
  }
  return (
    <g
      style={{
        transformOrigin: "200px 130px",
        transform: open ? "scale(1, 1)" : "scale(0.16, 1.05)",
        transition: "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
      {wedges}
    </g>
  );
}

export default function CartIllustration({
  svgRef,
  tubs = [],
  umbrellaOpen = false,
  names = "",
  dateText = "",
  fancyBoard = false,
  storyCards = false,
  extraHours = 0,
}) {
  const placed = layoutTubs(tubs.length);
  const alcoholicSpots = placed.filter((p) => tubs[p.i] && tubs[p.i].alcoholic);
  const nameSize = names.length > 22 ? 11 : names.length > 16 ? 13 : names.length > 11 ? 15 : 18;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 440"
      role="img"
      aria-label="Your Wonkie ice cream cart"
      className="cart-svg"
    >
      <defs>
        <filter id="wc-edge" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="wc-wash" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="5" />
        </filter>
        <filter id="wc-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.09 0" />
        </filter>
        <clipPath id="cart-body-clip">
          <rect x="84" y="276" width="232" height="84" rx="10" />
        </clipPath>
      </defs>

      {/* paper + watercolour wash */}
      <rect width="400" height="440" fill="#fffaf3" />
      <g filter="url(#wc-wash)" opacity="0.8">
        <ellipse cx="200" cy="215" rx="150" ry="150" fill={PINK_SOFT} />
        <ellipse cx="120" cy="330" rx="90" ry="60" fill="#e8f5b8" opacity="0.7" />
        <ellipse cx="300" cy="120" rx="80" ry="55" fill="#ffe8b5" opacity="0.7" />
      </g>

      <g filter="url(#wc-edge)">
        {/* ground shadow */}
        <ellipse cx="200" cy="400" rx="130" ry="9" fill="rgba(91,58,46,0.18)" />

        {/* pole */}
        <line x1="200" y1="60" x2="200" y2="264" stroke={WOOD} strokeWidth="5" strokeLinecap="round" />

        {/* wheels + handle */}
        <path d="M316 292 L352 268 L360 274" stroke={WOOD} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {[128, 272].map((x) => (
          <g key={x}>
            <circle cx={x} cy="372" r="25" fill="#fff" stroke={INK} strokeWidth="3" />
            <circle cx={x} cy="372" r="4" fill={INK} />
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1={x} y1="372" x2={x + 22 * Math.cos((a * Math.PI) / 180)} y2={372 + 22 * Math.sin((a * Math.PI) / 180)} stroke={INK} strokeWidth="1.4" />
            ))}
            {[0, 45, 90, 135].map((a) => (
              <line key={`m${a}`} x1={x} y1="372" x2={x - 22 * Math.cos((a * Math.PI) / 180)} y2={372 - 22 * Math.sin((a * Math.PI) / 180)} stroke={INK} strokeWidth="1.4" />
            ))}
          </g>
        ))}

        {/* cart body */}
        <rect x="84" y="276" width="232" height="84" rx="10" fill={PINK_SOFT} stroke="#e58bb2" strokeWidth="2.4" />
        <g clipPath="url(#cart-body-clip)">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x={84 + i * 29} y="276" width="14.5" height="84" fill={PINK} opacity="0.45" />
          ))}
        </g>
        {/* counter */}
        <rect x="70" y="262" width="260" height="16" rx="7" fill={CREAM} stroke={WOOD} strokeWidth="2.4" />

        {/* tubs */}
        {placed.map((p) => (
          <Tub key={p.i} cx={p.cx} baseY={p.baseY} scale={p.scale} tub={tubs[p.i]} index={p.i} />
        ))}

        {/* story cards */}
        {storyCards && (
          <g>
            {[-9, 0, 9].map((r, i) => (
              <g key={r} transform={`translate(${322 + i * 3} 258) rotate(${r})`}>
                <rect x="-11" y="-34" width="22" height="34" rx="3" fill="#fff" stroke={WOOD} strokeWidth="1.4" />
                <line x1="-6" y1="-24" x2="6" y2="-24" stroke={PINK} strokeWidth="1.6" />
                <line x1="-6" y1="-18" x2="4" y2="-18" stroke="#d9c4ad" strokeWidth="1.2" />
                <line x1="-6" y1="-13" x2="5" y2="-13" stroke="#d9c4ad" strokeWidth="1.2" />
              </g>
            ))}
          </g>
        )}

        {/* umbrella canopy last so it sits over the pole top */}
        <Canopy open={umbrellaOpen} />
        <circle cx="200" cy="55" r="5" fill="#ffd54a" stroke="#e8a800" strokeWidth="1.2" />

        {/* name board */}
        <g transform="translate(200 318)">
          <rect x="-86" y="-30" width="172" height="60" rx="9" fill="#fffdf6" stroke={fancyBoard ? "#e0b46a" : "#e3cdb6"} strokeWidth={fancyBoard ? 4 : 1.8} />
          {fancyBoard && (
            <g>
              <rect x="-80" y="-24" width="160" height="48" rx="6" fill="none" stroke="#f0d79c" strokeWidth="1.2" />
              {[[-86, -30], [86, -30], [-86, 30], [86, 30]].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="7" fill={PINK} stroke="#e58bb2" strokeWidth="1" />
                  <circle cx={x} cy={y} r="2.5" fill="#ffd54a" />
                  <circle cx={x + (x < 0 ? 8 : -8)} cy={y + (y < 0 ? 6 : -6)} r="4" fill="#cfe58a" />
                </g>
              ))}
            </g>
          )}
          <text x="0" y="-3" textAnchor="middle" fontSize={nameSize} fill={names ? INK : "#c9b5a3"} fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fontWeight="600">
            {names || "Your names"}
          </text>
          <text x="0" y="17" textAnchor="middle" fontSize="10.5" letterSpacing="2.2" fill={dateText ? "#8a6a58" : "#d4c3b4"} fontFamily="Georgia, 'Times New Roman', serif">
            {dateText || "DD.MM.YY"}
          </text>
        </g>

        {extraHours > 0 && (
          <g transform="translate(52 96)">
            <circle r="24" fill="#fff" stroke={PINK} strokeWidth="3" />
            <path d="M0 -13 V0 L9 6" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <text y="39" textAnchor="middle" fontSize="12" fill={INK} fontFamily="Georgia, serif" fontStyle="italic">+{extraHours}h</text>
          </g>
        )}
      </g>

      {/* sparkles for boozy tubs (outside edge filter so they stay crisp) */}
      {alcoholicSpots.map((p, i) => (
        <Sparkle key={p.i} x={p.cx + 16 * p.scale} y={p.baseY - 74 * p.scale} delay={(i % 4) * 0.4} />
      ))}

      {/* paper grain on top */}
      <rect width="400" height="440" filter="url(#wc-grain)" pointerEvents="none" />
    </svg>
  );
}
