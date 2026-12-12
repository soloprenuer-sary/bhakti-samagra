/* One motion system: Lenis smooth scrolling driven by GSAP's ticker. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

const browser = typeof window !== 'undefined';
const media = (q) => browser && window.matchMedia(q).matches;
export const reduce = media('(prefers-reduced-motion: reduce)');
export const fine = media('(hover: hover) and (pointer: fine)');

/* wheel and trackpad are eased; touch keeps the phone's own momentum */
export const lenis = !browser || reduce ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.95, smoothWheel: true, allowNestedScroll: true, anchors: { offset: -96 } });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export { gsap, ScrollTrigger };
