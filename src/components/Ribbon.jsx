'use client';
/* A ribbon of deity names that drifts on its own and speeds up, or turns back, with the scroll. */
import { useEffect, useRef } from 'react';
import { Link } from '../lib/router.jsx';
import { useShop, catUrl } from '../lib/shop.jsx';
import { gsap, lenis, reduce } from '../lib/motion.js';

export default function Ribbon() {
  const { D } = useShop();
  const track = useRef();
  useEffect(() => {
    if (reduce) return undefined;
    const loop = gsap.to(track.current, { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
    loop.totalTime(400); // room to run backwards
    let direction = 1;
    const onScroll = ({ velocity }) => {
      if (velocity) direction = velocity > 0 ? 1 : -1;
      gsap.to(loop, { timeScale: direction * (1 + Math.min(Math.abs(velocity) / 6, 5)), duration: 0.2, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: direction, duration: 0.8 }) });
    };
    const off = lenis?.on('scroll', onScroll);
    return () => { off?.(); loop.kill(); };
  }, []);
  const names = (hidden) => D.deities.map((d) => (
    <Link key={d.key + hidden} to={catUrl('deity', d.key)} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>{d.label}<i>◆</i></Link>
  ));
  return <nav className="ribbon" aria-label="Deities"><div className="ribbon__track" ref={track}>{names(false)}{names(true)}</div></nav>;
}
