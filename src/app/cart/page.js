"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CONE_STEP,
  FLAVOURS,
  FLAVOUR_BY_ID,
  MAX_CONES,
  MAX_EXTRA_TUBS,
  PACKAGES,
  WHATSAPP_NUMBER,
  computeCart,
  fmt,
  scooperText,
} from "@/lib/cartData";
import "./cart.css";

const STAGE_W = 460;
const STAGE_H = 470;

// Scale the fixed-size 460x470 cart to fit its container (and, on phones,
// a short pinned strip) so every absolute position in the artwork stays true.
function useCartScale(wrapRef) {
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const calc = () => {
      const w = el.clientWidth;
      const pinned = window.innerWidth < 900;
      const byW = w / STAGE_W;
      const byH = pinned ? (window.innerHeight * 0.36) / STAGE_H : Infinity;
      setK(Math.max(0.3, Math.min(1, byW, byH)));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    window.addEventListener("resize", calc);
    return () => { ro.disconnect(); window.removeEventListener("resize", calc); };
  }, [wrapRef]);
  return k;
}

function Umbrella() {
  return (
    <div className="umb cb-umb">
      <svg viewBox="0 0 380 250" width="380" height="250" aria-hidden="true">
        <g filter="url(#wcEdge)">
          <rect x="187" y="96" width="6" height="156" rx="3" fill="#A7836B" opacity="0.85" />
          <path d="M190 16 L20 112 L77 112 Z" fill="#ff7bb6" opacity="0.78" />
          <path d="M190 16 L77 112 L133 112 Z" fill="#FFF7EC" opacity="0.95" />
          <path d="M190 16 L133 112 L190 112 Z" fill="#ff7bb6" opacity="0.72" />
          <path d="M190 16 L190 112 L247 112 Z" fill="#FFF7EC" opacity="0.95" />
          <path d="M190 16 L247 112 L303 112 Z" fill="#ff7bb6" opacity="0.8" />
          <path d="M190 16 L303 112 L360 112 Z" fill="#FFF7EC" opacity="0.95" />
          <path d="M20 112 Q48 136 77 112 Z" fill="#ff7bb6" opacity="0.85" />
          <path d="M77 112 Q105 136 133 112 Z" fill="#FCE9DF" />
          <path d="M133 112 Q161 136 190 112 Z" fill="#ff7bb6" opacity="0.8" />
          <path d="M190 112 Q218 136 247 112 Z" fill="#FCE9DF" />
          <path d="M247 112 Q275 136 303 112 Z" fill="#ff7bb6" opacity="0.85" />
          <path d="M303 112 Q331 136 360 112 Z" fill="#FCE9DF" />
          <path d="M190 16 L40 104" stroke="#ff5fa6" strokeWidth="7" opacity="0.25" strokeLinecap="round" />
          <path d="M190 16 L250 108" stroke="#ff5fa6" strokeWidth="9" opacity="0.18" strokeLinecap="round" />
          <path d="M190 16 L20 112 Q48 136 77 112 Q105 136 133 112 Q161 136 190 112 Q218 136 247 112 Q275 136 303 112 Q331 136 360 112 Z" fill="none" stroke="#8C6656" strokeWidth="1.6" strokeLinejoin="round" opacity="0.7" />
          <circle cx="190" cy="14" r="6" fill="#C9717F" opacity="0.85" />
        </g>
      </svg>
    </div>
  );
}

function CartStage({ cart, umbrella, board, names, date, cones }) {
  const { pk, cap, chosen } = cart;
  const tw = Math.max(34, Math.min(64, Math.floor(380 / cap) - 6));
  const tubs = Array.from({ length: cap }, (_, i) => {
    const f = FLAVOUR_BY_ID[chosen[i]];
    return { f, w: tw };
  });

  return (
    <div className="cb-cart">
      {/* background washes */}
      <div className="wcs cb-wash" style={{ left: 20, top: 150, width: 300, height: 240, background: "rgba(255,123,182,.32)" }} />
      <div className="wcs cb-wash" style={{ right: 0, top: 230, width: 240, height: 200, background: "rgba(226,247,94,.34)" }} />
      <div className="wcs cb-wash" style={{ left: 60, top: 420, width: 340, height: 46, background: "rgba(140,110,95,.22)" }} />

      {umbrella && <Umbrella />}

      {/* tubs */}
      <div className="cb-tubs">
        {tubs.map((t, i) => (
          <div key={i} className="cb-tub" style={{ width: t.w }}>
            {t.f ? (
              <div
                className="scoop wc cb-scoop"
                style={{ background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,.55) 0 18%, ${t.f.color} 55%), ${t.f.color}` }}
              />
            ) : (
              <div className="cb-scoop-empty" />
            )}
            <div className="wc cb-tubbody" />
            {t.f && t.f.boozy && <div className="cb-boozy">✦</div>}
          </div>
        ))}
      </div>

      {/* counter top */}
      <div className="wc cb-counter" />

      {/* cart body */}
      <div className="wc cb-body" />
      <div className="wc cb-logo-pill" />
      <div className="cb-logo-text">wonkie</div>

      {/* custom board */}
      {board && (
        <div className="board cb-board">
          <div className="cb-rope" style={{ left: 54 }} />
          <div className="cb-rope" style={{ right: 54 }} />
          <div className="wc cb-board-face" />
          <div className="cb-board-text">
            <div className="cb-board-names">{names || "Your names here"}</div>
            <div className="cb-board-date">{date}</div>
          </div>
        </div>
      )}

      {/* wheels */}
      <div className="wc cb-wheel" style={{ left: 82 }} />
      <div className="wc cb-wheel" style={{ right: 82 }} />

      {/* story cards (Grand) */}
      {pk.id === "grand" && (
        <div className="fadein cb-cards">
          <div className="wc" style={{ position: "absolute", left: 4, top: 6, width: 46, height: 62, background: "#FFF7EC", border: "1.5px solid rgba(140,102,86,.7)", borderRadius: 6, transform: "rotate(-14deg)" }} />
          <div className="wc" style={{ position: "absolute", left: 14, top: 2, width: 46, height: 62, background: "rgba(250,226,140,.9)", border: "1.5px solid rgba(140,102,86,.7)", borderRadius: 6, transform: "rotate(-4deg)" }} />
          <div className="cb-script" style={{ position: "absolute", left: 18, top: 10, width: 40, fontSize: 12, lineHeight: 1, transform: "rotate(-4deg)" }}>flavour story</div>
        </div>
      )}

      {/* cone holder */}
      {cones > 0 && (
        <div className="fadein cb-cones">
          <div style={{ position: "absolute", left: 8, top: 0, display: "flex", gap: 4 }}>
            <div className="wc cb-cone" style={{ background: "linear-gradient(180deg, #E2B373, #C68A4C)" }} />
            <div className="wc cb-cone" style={{ marginTop: -6, background: "linear-gradient(180deg, #E8BC7C, #C68A4C)" }} />
            <div className="wc cb-cone" style={{ background: "linear-gradient(180deg, #E2B373, #BF8246)" }} />
          </div>
          <div className="wc" style={{ position: "absolute", left: 2, top: 30, width: 70, height: 26, borderRadius: 6, background: "rgba(226,247,94,.75)", border: "1.5px solid rgba(140,102,86,.7)" }} />
          <div className="cb-script" style={{ position: "absolute", left: 0, top: 64, width: 76, textAlign: "center", fontWeight: 700, fontSize: 15 }}>{cones} cones</div>
        </div>
      )}
    </div>
  );
}

function Toggle({ on, onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`cb-pill-btn${on ? " on" : ""}`}>
      {on ? "Added" : "Add"}
    </button>
  );
}

export default function CartBuilderPage() {
  const [pkgId, setPkgId] = useState("popular");
  const [picks, setPicks] = useState(["matcha", "choc", "rum", "vanilla"]);
  const [extra, setExtra] = useState(0);
  const [umbrella, setUmbrella] = useState(true);
  const [board, setBoard] = useState(true);
  const [cones, setCones] = useState(0);
  const [names, setNames] = useState("Kean & Mei");
  const [date, setDate] = useState("20.12.26");

  const wrapRef = useRef(null);
  const k = useCartScale(wrapRef);

  const cart = computeCart({ pkgId, picks, extra, umbrella, board, cones });
  const { pk, cap, chosen, lines, total, deposit } = cart;

  const pickFlavour = (id) => {
    let p = picks.slice(0, cap);
    if (p.includes(id)) p = p.filter((x) => x !== id);
    else {
      if (p.length >= cap) p.shift();
      p.push(id);
    }
    setPicks(p);
  };

  const changeCones = (n) => setCones(Math.max(0, Math.min(MAX_CONES, Number.isFinite(n) ? n : 0)));

  const waText = [
    "Hi Wonkie! I built our ice cream cart on your website and I'd love to book it.",
    "",
    `Package: ${pk.name} (${pk.tubs} tubs, ${pk.hrs} hrs, ${pk.pax})`,
    `Tubs (${cap}): ${chosen.map((id) => FLAVOUR_BY_ID[id].name).join(", ") || "—"}`,
    extra ? `Extra 5L tubs: ${extra}` : null,
    `Umbrella: ${umbrella ? "yes" : "no"}`,
    board ? `Custom board: ${names || "—"} · ${date || "—"}` : "Custom board: no",
    cones ? `Cones: ${cones}` : null,
    "",
    `Total: RM${fmt(total)} (deposit RM${fmt(deposit)})`,
  ].filter((l) => l !== null).join("\n");
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

  const chip = (f) => {
    const on = chosen.includes(f.id);
    return (
      <button type="button" key={f.id} onClick={() => pickFlavour(f.id)} className={`cb-chip${on ? " on" : ""}`} aria-pressed={on}>
        <span className="cb-swatch" style={{ background: f.color }} />
        {f.name}
      </button>
    );
  };

  return (
    <main className="cb">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id="wcEdge" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="0.5" />
          </filter>
          <filter id="wcSoft" x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="6" />
          </filter>
          <filter id="paperGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="2" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.25  0 0 0 0.09 0" />
          </filter>
        </defs>
      </svg>

      <div className="cb-wrap">
        <header className="cb-head">
          <Link href="/" className="cb-logo" aria-label="Back to Wonkie">
            <Image src="/images/WONKIE_LOGO_1.png" alt="wonkie" width={140} height={140} priority />
          </Link>
          <h1 className="cb-title">Build your ice cream cart</h1>
          <p className="cb-sub">Pick a package, tap your flavours, dress up the cart. Watch it come to life.</p>
        </header>

        <div className="cb-cols">
          {/* LEFT: configurator */}
          <div className="cb-left">
            <section className="cb-card">
              <h2 className="cb-h2">1 · Package</h2>
              <div className="cb-pkgs">
                {Object.values(PACKAGES).map((p) => (
                  <button type="button" key={p.id} onClick={() => setPkgId(p.id)} className={`cb-pkg${pkgId === p.id ? " on" : ""}`} aria-pressed={pkgId === p.id}>
                    <span className="cb-pkg-name">{p.name}</span>
                    <span className="cb-pkg-price">RM{fmt(p.price)}</span>
                    <span className="cb-pkg-line first">{p.pax}</span>
                    <span className="cb-pkg-line">{p.tubs} tubs · {p.hrs} hrs</span>
                    <span className="cb-pkg-line">{scooperText(p.scoopers)}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="cb-card">
              <div className="cb-row-between">
                <h2 className="cb-h2">2 · Flavours</h2>
                <span className="cb-muted-sm">{chosen.length} of {cap} tubs filled</span>
              </div>
              <div className="cb-label">Classic</div>
              <div className="cb-chips">{FLAVOURS.filter((f) => !f.boozy).map(chip)}</div>
              <div className="cb-label" style={{ marginTop: 4 }}>Boozy · +RM100 per tub</div>
              <div className="cb-chips">{FLAVOURS.filter((f) => f.boozy).map(chip)}</div>
            </section>

            <section className="cb-card">
              <h2 className="cb-h2">3 · Make it yours</h2>

              <div className="cb-opt">
                <div>
                  <div className="cb-opt-name">Striped cart umbrella</div>
                  <div className="cb-opt-desc">Shade + the photo moment · RM100</div>
                </div>
                <Toggle on={umbrella} onClick={() => setUmbrella(!umbrella)} />
              </div>

              <div className="cb-opt cb-opt-col">
                <div className="cb-row-between" style={{ gap: 12 }}>
                  <div>
                    <div className="cb-opt-name">Custom board</div>
                    <div className="cb-opt-desc">Your names, hung on the cart · RM100</div>
                  </div>
                  <Toggle on={board} onClick={() => setBoard(!board)} />
                </div>
                {board && (
                  <div className="cb-two">
                    <label className="cb-input-label">Names on the board
                      <input value={names} maxLength={22} onChange={(e) => setNames(e.target.value)} className="cb-input" />
                    </label>
                    <label className="cb-input-label">Date
                      <input value={date} maxLength={10} onChange={(e) => setDate(e.target.value)} className="cb-input" />
                    </label>
                  </div>
                )}
              </div>

              <div className="cb-opt">
                <div>
                  <div className="cb-opt-name">Extra 5L tub · 50 scoops</div>
                  <div className="cb-opt-desc">RM180 non-alcoholic · RM280 alcoholic</div>
                </div>
                <div className="cb-stepper">
                  <button type="button" onClick={() => setExtra(Math.max(0, extra - 1))} aria-label="Remove a tub" className="cb-round">−</button>
                  <span className="cb-count">{extra}</span>
                  <button type="button" onClick={() => setExtra(Math.min(MAX_EXTRA_TUBS, extra + 1))} aria-label="Add a tub" className="cb-round dark">+</button>
                </div>
              </div>

              <div className="cb-opt last">
                <div>
                  <div className="cb-opt-name">Cones</div>
                  <div className="cb-opt-desc">Swap cups for crunchy cones · RM1.50 each</div>
                </div>
                <div className="cb-stepper" style={{ gap: 8 }}>
                  <button type="button" onClick={() => changeCones(cones - CONE_STEP)} aria-label="50 fewer cones" className="cb-round">−</button>
                  <input
                    type="number" min="0" step={CONE_STEP} value={cones}
                    onChange={(e) => changeCones(parseInt(e.target.value, 10))}
                    aria-label="Number of cones" className="cb-input cb-cone-input"
                  />
                  <button type="button" onClick={() => changeCones(cones + CONE_STEP)} aria-label="50 more cones" className="cb-round dark">+</button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: live watercolour cart */}
          <div className="cb-right">
            <div className="cb-stage-card">
              <svg className="cb-grain" width="100%" height="100%" aria-hidden="true"><rect width="100%" height="100%" filter="url(#paperGrain)" /></svg>
              <div ref={wrapRef} className="cb-fit">
                <div className="cb-fit-box" style={{ width: STAGE_W * k, height: STAGE_H * k }}>
                  <div className="cb-fit-inner" style={{ transform: `scale(${k})` }}>
                    <CartStage cart={cart} umbrella={umbrella} board={board} names={names} date={date} cones={cones} />
                  </div>
                </div>
              </div>
              <div className="cb-pills">
                <span>{pk.name} · {pk.hrs} hrs</span>
                <span>{cap} tubs · {scooperText(pk.scoopers)}</span>
                <span>{pk.pax}</span>
              </div>
            </div>

            <div className="cb-card cb-total">
              {lines.map((l) => (
                <div key={l.label} className="cb-line"><span>{l.label}</span><span>RM{l.amt}</span></div>
              ))}
              <div className="cb-rule" />
              <div className="cb-row-between">
                <span className="cb-total-h">Your cart</span>
                <span className="cb-total-n">RM{fmt(total)}</span>
              </div>
              <div className="cb-deposit">RM{fmt(deposit)} deposit (50%) locks your date</div>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="cb-wa">Book my cart on WhatsApp</a>
              <div className="cb-wa-note">Sends your full setup to Genevia — no forms, no back-and-forth.</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
