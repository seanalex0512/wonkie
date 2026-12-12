"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "./Icons";

const ORDER_URL = "https://wonkieicecream.beepit.com/ordering/?type=delivery";

export default function Hero() {
  return (
    <section id="top" className="hero-duo">
      <h1 className="sr-only">Wonkie — normal is not on our menu. Handmade ice cream in Penang.</h1>

      <a
        href={ORDER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="hero-tile hero-tile-order"
        aria-label="Order Wonkie ice cream online"
      >
        <Image
          src="/ice-cream/image.png"
          alt=""
          width={420}
          height={420}
          priority
          className="hero-tile-art"
        />
        <div className="hero-tile-text">
          <span className="hero-tile-kicker">delivery &amp; pickup</span>
          <span className="hero-tile-title">Order online</span>
          <span className="hero-tile-go"><ArrowUpRight /></span>
        </div>
      </a>

      <Link href="/cart" className="hero-tile hero-tile-wedding" aria-label="Build your wedding ice cream cart">
        <Image
          src="/images/weddingimg.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 820px) 100vw, 50vw"
          className="hero-tile-photo"
        />
        <div className="hero-tile-text">
          <span className="hero-tile-kicker">weddings &amp; events</span>
          <span className="hero-tile-title">Build your wedding cart</span>
          <span className="hero-tile-go"><ArrowUpRight /></span>
        </div>
      </Link>
    </section>
  );
}
