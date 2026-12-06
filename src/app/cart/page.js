"use client";
import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import CartIllustration from "@/components/CartIllustration";
import {
  ALCOHOLIC_SURCHARGE,
  EXTRA_HOUR_PRICE,
  EXTRA_TUB_PRICE,
  FLAVOURS,
  FLAVOUR_BY_NAME,
  MAX_EXTRA_HOURS,
  MAX_EXTRA_TUBS,
  NAME_BOARD_PRICE,
  PACKAGES,
  STORY_CARDS_PRICE,
  TBC_FLAVOUR,
  UMBRELLA_PRICE,
  WHATSAPP_NUMBER,
  computeTotals,
  recommendPackage,
} from "@/lib/cartData";
import "./cart.css";

const TBC_COLOUR = "#f4b6d2";

function toTub(name) {
  if (!name) return null;
  if (name === TBC_FLAVOUR) return { name, colour: TBC_COLOUR, tbc: true, alcoholic: false };
  const f = FLAVOUR_BY_NAME[name];
  return { name, colour: f.colour, alcoholic: f.alcoholic };
}

function formatShort(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y.slice(2)}`;
}

function formatLong(iso) {
  if (!iso) return "—";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-MY", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

function svgToPngBlob(svgEl) {
  return new Promise((resolve, reject) => {
    const xml = new XMLSerializer().serializeToString(svgEl);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1100;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fffaf3";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}

function Section({ n, title, children, hint }) {
  return (
    <section className="cb-section">
      <div className="cb-section-head">
        <span className="cb-num">{n}</span>
        <h2 className="cb-h">{title}</h2>
      </div>
      {hint && <p className="cb-hint">{hint}</p>}
      {children}
    </section>
  );
}

function Toggle({ on, onChange, name, desc, price }) {
  return (
    <button type="button" className={`cb-toggle${on ? " on" : ""}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="cb-toggle-box" aria-hidden="true">{on ? "✓" : ""}</span>
      <span className="cb-toggle-text">
        <span className="cb-toggle-name">{name}</span>
        <span className="cb-toggle-desc">{desc}</span>
      </span>
      <span className="cb-toggle-price">{price}</span>
    </button>
  );
}

function Stepper({ value, onChange, min = 0, max, label }) {
  return (
    <div className="cb-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`less ${label}`}>−</button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`more ${label}`}>+</button>
    </div>
  );
}

export default function CartBuilderPage() {
  const svgRef = useRef(null);

  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("");
  const [venue, setVenue] = useState("");

  const [pkgId, setPkgId] = useState(null);
  const [extraTubs, setExtraTubs] = useState(0);
  const [slotsRaw, setSlotsRaw] = useState([]);

  const [umbrella, setUmbrella] = useState(false);
  const [nameBoard, setNameBoard] = useState(false);
  const [storyCards, setStoryCards] = useState(false);
  const [extraHours, setExtraHours] = useState(0);
  const [imageMsg, setImageMsg] = useState("");

  const pkg = PACKAGES.find((p) => p.id === pkgId) || null;
  const total = pkg ? pkg.tubs + extraTubs : 0;
  const slots = useMemo(() => Array.from({ length: total }, (_, i) => slotsRaw[i] ?? null), [slotsRaw, total]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  const names = nameA && nameB ? `${nameA.trim()} & ${nameB.trim()}` : (nameA || nameB).trim();
  const recommended = recommendPackage(guests);
  const hasStoryCards = storyCards || !!pkg?.storyCardsIncluded;

  const emptyCount = slots.filter((s) => s === null).length;
  const totals = computeTotals({ pkg, extraTubs, slots, umbrella, nameBoard, storyCards, extraHours });

  const missing = [];
  if (!names) missing.push("your names");
  if (!date || date < minDate) missing.push("a future date");
  if (!pkg) missing.push("a package");
  else if (emptyCount > 0) missing.push(`${emptyCount} more flavour${emptyCount === 1 ? "" : "s"}`);
  const ready = missing.length === 0;

  const illustrationTubs = pkg ? slots.map(toTub) : [null, null, null];

  const setSlot = (i, v) => {
    const next = [...slots];
    next[i] = v;
    setSlotsRaw(next);
  };

  const pickFlavour = (name) => {
    if (slots.includes(name)) {
      setSlot(slots.indexOf(name), null);
      return;
    }
    const i = slots.indexOf(null);
    if (i === -1) return;
    setSlot(i, name);
  };

  const fillTbc = () => {
    if (emptyCount === 0) {
      setSlotsRaw(slots.map((s) => (s === TBC_FLAVOUR ? null : s)));
    } else {
      setSlotsRaw(slots.map((s) => s ?? TBC_FLAVOUR));
    }
  };

  const choosePackage = (id) => {
    setPkgId(id);
    const p = PACKAGES.find((x) => x.id === id);
    if (!p) return;
    if (id === "grand") setStoryCards(false);
  };

  const buildMessage = () => {
    const addons = [];
    if (umbrella) addons.push("Cart umbrella");
    if (nameBoard) addons.push("Custom name board");
    if (hasStoryCards) addons.push(pkg?.storyCardsIncluded ? "Flavour story cards (included)" : "Flavour story cards");
    if (extraHours > 0) addons.push(`Extra service hour x${extraHours}`);
    const lines = [
      "Hi Wonkie! I built our ice cream cart on your website and I'd love to book it.",
      "",
      `Couple / host: ${names}`,
      `Date: ${formatLong(date)}`,
      `Guests: ${guests || "—"}`,
      `Venue: ${venue || "—"}`,
      "",
      `Package: ${pkg.name} (${pkg.tubs} tubs)${extraTubs ? ` + ${extraTubs} extra tub${extraTubs > 1 ? "s" : ""}` : ""}`,
      `Flavours: ${slots.join(", ")}`,
      `Add-ons: ${addons.length ? addons.join(", ") : "None"}`,
      "",
      `Estimated total: RM ${totals.total.toLocaleString()}`,
    ];
    return lines.join("\n");
  };

  const bookOnWhatsApp = () => {
    if (!ready) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const saveImage = async () => {
    if (!svgRef.current) return;
    setImageMsg("");
    try {
      const blob = await svgToPngBlob(svgRef.current);
      const file = new File([blob], "my-wonkie-cart.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: names ? `${names} — our Wonkie ice cream cart` : "Our Wonkie ice cream cart" });
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "my-wonkie-cart.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setImageMsg("Saved! Attach it to your WhatsApp chat with us.");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      setImageMsg("Couldn't save the picture on this browser — a screenshot works too.");
    }
  };

  return (
    <main className="cb">
      <header className="cb-top">
        <Link href="/" className="cb-logo" aria-label="Back to Wonkie">
          <Image src="/images/WONKIE_LOGO_1.png" alt="wonkie" width={96} height={96} priority />
        </Link>
        <div>
          <span className="kicker">— weddings & events</span>
          <h1 className="cb-title">Build your <em>ice cream cart.</em></h1>
        </div>
      </header>

      <div className="cb-layout">
        <div className="cb-form">
          <Section n="01" title="Your day" hint="Pop your names and date in first — watch them land on the cart.">
            <div className="cb-grid">
              <label className="field">
                <span>name one</span>
                <input value={nameA} maxLength={18} placeholder="e.g. Kean" onChange={(e) => setNameA(e.target.value)} />
              </label>
              <label className="field">
                <span>name two</span>
                <input value={nameB} maxLength={18} placeholder="e.g. Mei" onChange={(e) => setNameB(e.target.value)} />
              </label>
              <label className="field">
                <span>date</span>
                <input type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
                {date && date < minDate && <span className="field-error">Please choose a future date</span>}
              </label>
              <label className="field">
                <span>estimated guests</span>
                <input type="number" min="1" placeholder="e.g. 180" value={guests} onChange={(e) => setGuests(e.target.value)} />
              </label>
              <label className="field cb-wide">
                <span>venue (optional)</span>
                <input value={venue} placeholder="venue name or area" onChange={(e) => setVenue(e.target.value)} />
              </label>
            </div>
          </Section>

          <Section n="02" title="Pick a package">
            <div className="cb-pkgs">
              {PACKAGES.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  className={`cb-pkg${pkgId === p.id ? " on" : ""}`}
                  onClick={() => choosePackage(p.id)}
                  aria-pressed={pkgId === p.id}
                >
                  {recommended === p.id && <span className="cb-badge">suits your guest count</span>}
                  {recommended !== p.id && p.popular && <span className="cb-badge alt">most popular</span>}
                  <span className="cb-pkg-name">{p.name}</span>
                  <span className="cb-pkg-meta">{p.guests} guests · {p.tubs} tubs · {p.hours}h service</span>
                  <span className="cb-pkg-price">RM {p.price.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section
            n="03"
            title="Fill your tubs"
            hint={pkg ? "Tap a flavour to drop it into the next empty tub. Tap a tub to take it out." : "Choose a package first and your tubs will appear."}
          >
            {pkg && (
              <>
                <div className="cb-slots" aria-label="Your tubs">
                  {slots.map((s, i) => {
                    const t = toTub(s);
                    return (
                      <button
                        type="button"
                        key={i}
                        className={`cb-slot${t ? " filled" : ""}`}
                        style={t ? { "--c": t.colour } : undefined}
                        onClick={() => s && setSlot(i, null)}
                        aria-label={t ? `Tub ${i + 1}: ${t.name}. Tap to remove` : `Tub ${i + 1}: empty`}
                      >
                        <span className="cb-slot-dot">{t ? "" : "?"}</span>
                        <span className="cb-slot-name">{t ? (t.tbc ? "after tasting" : t.name) : `tub ${i + 1}`}</span>
                        {t && t.alcoholic && <span className="cb-slot-tag">+RM{ALCOHOLIC_SURCHARGE}</span>}
                      </button>
                    );
                  })}
                </div>

                <div className="cb-chips-label">Non-alcoholic</div>
                <div className="cb-chips">
                  {FLAVOURS.filter((f) => !f.alcoholic).map((f) => (
                    <button type="button" key={f.name} className={`cb-chip${slots.includes(f.name) ? " on" : ""}`} onClick={() => pickFlavour(f.name)} disabled={!slots.includes(f.name) && emptyCount === 0}>
                      <i style={{ background: f.colour }} />
                      {f.name}
                    </button>
                  ))}
                </div>
                <div className="cb-chips-label">Alcoholic · +RM{ALCOHOLIC_SURCHARGE} per tub ✦</div>
                <div className="cb-chips">
                  {FLAVOURS.filter((f) => f.alcoholic).map((f) => (
                    <button type="button" key={f.name} className={`cb-chip${slots.includes(f.name) ? " on" : ""}`} onClick={() => pickFlavour(f.name)} disabled={!slots.includes(f.name) && emptyCount === 0}>
                      <i style={{ background: f.colour }} />
                      {f.name}
                    </button>
                  ))}
                </div>
                <button type="button" className="cb-link" onClick={fillTbc}>
                  {emptyCount === 0 && slots.includes(TBC_FLAVOUR) ? "clear the ‘decide after tasting’ tubs" : "not sure yet? decide after your free tasting"}
                </button>
              </>
            )}
          </Section>

          <Section n="04" title="Add-ons" hint="Everything here shows up on your cart.">
            <div className="cb-toggles">
              <Toggle on={umbrella} onChange={setUmbrella} name="Cart umbrella" desc="Pops open over your cart" price={`+RM ${UMBRELLA_PRICE}`} />
              <Toggle on={nameBoard} onChange={setNameBoard} name="Custom name board" desc="Your names and date on a hand-finished board" price={`+RM ${NAME_BOARD_PRICE}`} />
              <Toggle
                on={hasStoryCards}
                onChange={(v) => !pkg?.storyCardsIncluded && setStoryCards(v)}
                name="Flavour story cards"
                desc={pkg?.storyCardsIncluded ? "Included in the Grand package" : "A little card telling each flavour's story"}
                price={pkg?.storyCardsIncluded ? "included" : `+RM ${STORY_CARDS_PRICE}`}
              />
              <div className="cb-row">
                <span className="cb-toggle-text">
                  <span className="cb-toggle-name">Extra tubs</span>
                  <span className="cb-toggle-desc">RM {EXTRA_TUB_PRICE} each — pick their flavours above</span>
                </span>
                <Stepper value={extraTubs} onChange={setExtraTubs} max={MAX_EXTRA_TUBS} label="extra tubs" />
              </div>
              <div className="cb-row">
                <span className="cb-toggle-text">
                  <span className="cb-toggle-name">Extra service hours</span>
                  <span className="cb-toggle-desc">RM {EXTRA_HOUR_PRICE} per extra hour</span>
                </span>
                <Stepper value={extraHours} onChange={setExtraHours} max={MAX_EXTRA_HOURS} label="extra hours" />
              </div>
            </div>
            <p className="cb-fine">Transport (Mainland RM 200, outstation to be advised) and optional burnt-butter cones (RM 1.50/pc) are confirmed with your quote.</p>
          </Section>
        </div>

        <aside className="cb-side">
          <div className="cb-stage">
            <CartIllustration
              svgRef={svgRef}
              tubs={illustrationTubs}
              umbrellaOpen={umbrella}
              names={names}
              dateText={formatShort(date)}
              fancyBoard={nameBoard}
              storyCards={hasStoryCards}
              extraHours={extraHours}
            />
          </div>

          <div className="cb-total">
            <ul className="cb-lines">
              {totals.lines.length === 0 && <li className="cb-empty">Choose a package to start your total.</li>}
              {totals.lines.map((l) => (
                <li key={l.label}><span>{l.label}</span><span>RM {l.amount.toLocaleString()}</span></li>
              ))}
            </ul>
            <div className="cb-sum">
              <span>Estimated total</span>
              <strong>RM {totals.total.toLocaleString()}</strong>
            </div>
            {!ready && <p className="cb-missing">Still needed: {missing.join(", ")}.</p>}
            <button type="button" className="btn btn-pink cb-book" onClick={bookOnWhatsApp} disabled={!ready}>
              <span>book my cart on whatsapp</span>
            </button>
            <button type="button" className="btn btn-outline cb-save" onClick={saveImage}>
              <span>save my cart picture</span>
            </button>
            {imageMsg && <p className="cb-fine" role="status">{imageMsg}</p>}
            <p className="cb-fine">Your details open in a WhatsApp chat with Wonkie — nothing is sent until you press send. Prices are an estimate until confirmed.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
