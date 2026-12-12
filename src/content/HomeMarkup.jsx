'use client';
import { Link } from '../lib/router.jsx';

export default function HomeMarkup({ slots }) {
  return (<>


{/* ============ HERO: THE MURAL WINDOW ============ */}
<section className={"hero pattern"} id={"top"} aria-labelledby={"heroTitle"}>
  <div className={"wrap hero__grid"}>
    <div className={"hero__copy"}>
      <span className={"eyebrow eyebrow--left hero__eyebrow"}>Handcrafted devotional art</span>
      <h1 className={"hero__title"} id={"heroTitle"}><span className={"hl"}><span>Where Divinity</span></span> <span className={"hl"}><span>Meets <em>Timeless</em></span></span> <span className={"hl"}><span>Artistry</span></span></h1>
      <p className={"hero__text"}>Discover exquisite expressions of devotion, handcrafted to bring grace, beauty and serenity into your sacred spaces.</p>
      <div className={"hero__cta"}><Link className={"btn btn--primary"} to={"/shop"}>Explore the collection</Link><a className={"link-arrow"} href={"#deities"}>Shop by deity</a></div>
      <ul className={"hero__facts"}><li>UV resin</li><li>Finished by hand</li><li>For the home mandir</li></ul>
    </div>
    <figure className={"mural"} id={"mural"}>
      <div className={"mural__stage"}>
        <img className={"mural__peacock mural__peacock--l"} src={"/assets/art/peacock-mural.svg"} alt={""} />
        <img className={"mural__peacock mural__peacock--r"} src={"/assets/art/peacock-mural.svg"} alt={""} />
        <div className={"mural__scene"}><img src={"/assets/art/mural-scene.svg"} alt={""} width={"300"} height={"420"} /></div>
        <div className={"mural__idols"} id={"muralIdols"}>{slots.idols}</div>
        <img className={"mural__frame"} src={"/assets/art/mural-frame.svg"} alt={""} />
        <img className={"mural__lotus mural__lotus--l"} src={"/assets/art/lotus-pink.svg"} alt={""} />
        <img className={"mural__lotus mural__lotus--r"} src={"/assets/art/lotus-pink.svg"} alt={""} />
      </div>
      <figcaption className={"mural__cap"}>Featured: <Link to={"/product/panchmukhi-hanuman"}>Panchmukhi Hanuman</Link></figcaption>
    </figure>
  </div>
</section>
<div className={"frieze"} aria-hidden={"true"}></div>

{slots.ribbon}
{/* ============ SHOP BY DEITY ============ */}
<section className={"sec deities pattern"} id={"deities"} aria-labelledby={"deitiesTitle"}>
  <div className={"wrap"}>
    <header className={"sec-head rv"}>
      <span className={"eyebrow"}>Shop by deity</span>
      <h2 className={"h2"} id={"deitiesTitle"}>Choose the form <em>you pray to</em></h2>
      <div className={"divider"} aria-hidden={"true"}></div>
      <p className={"lede"}>Each deity is a collection of its own, curated for the quiet corner of a home, a temple room or a gift of blessing.</p>
    </header>
    <div className={"deity-grid"} id={"deityGrid"}>{slots.deities}</div>
  </div>
</section>
<div className={"lotus-band"} aria-hidden={"true"}></div>

{/* ============ COLLECTION I · MAHADEV ============ */}
<section className={"coll coll--mahadev dark"} aria-labelledby={"c1Title"}>
  <div className={"coll__mandala"} aria-hidden={"true"}></div>
  <div className={"wrap coll__grid"} id={"collMahadev"}>
    <div className={"coll__copy rv"}>
      <span className={"eyebrow eyebrow--left"}>The Mahadev Collection</span>
      <h2 className={"h2"} id={"c1Title"}>The Great <em>Yogi</em>, in many forms</h2>
      <p className={"lede"}>Meditating, standing, dancing within the ring of fire: Shiva in the poses devotees return to again and again.</p>
      <Link className={"link-arrow"} to={"/shop?collection=mahadev"}>View the collection</Link>
    </div>
  {slots.mahadev}</div>
</section>

{/* ============ COLLECTION II · HANUMAN ============ */}
<section className={"coll coll--hanuman pattern"} aria-labelledby={"c2Title"}>
  <div className={"wrap"}>
    <header className={"coll__head rv"}>
      <span className={"eyebrow"}>The Hanuman Collection</span>
      <h2 className={"h2"} id={"c2Title"}>Strength, <em>devotion</em> and grace</h2>
      <Link className={"link-arrow"} to={"/shop?collection=hanuman"}>View the collection</Link>
    </header>
    <div className={"coll__row"} id={"collHanuman"}>{slots.hanuman}</div>
  </div>
</section>

{/* ============ COLLECTION III · GOLDEN HERITAGE ============ */}
<section className={"coll coll--golden dark"} aria-labelledby={"c3Title"}>
  <div className={"coll__ring"} aria-hidden={"true"}></div>
  <div className={"wrap coll__duo"} id={"collGolden"}>{slots.goldA}
    <div className={"coll__center rv"}>
      <span className={"eyebrow"}>The Golden Heritage Collection</span>
      <h2 className={"h2"} id={"c3Title"}>An antique <em>glow</em></h2>
      <p className={"lede"}>Warm golden finishes inspired by temple bronzes, for the pieces that deserve a place of honour.</p>
      <Link className={"link-arrow"} to={"/shop?collection=golden"}>View the collection</Link>
    </div>
  {slots.goldB}</div>
</section>
<div className={"lotus-band"} aria-hidden={"true"}></div>

{/* ============ BESTSELLING ============ */}
<section className={"sec best pattern"} id={"best"} aria-labelledby={"bestTitle"}>
  <div className={"wrap"}>
    <header className={"sec-head rv"}>
      <span className={"eyebrow"}>Bestselling idols</span>
      <h2 className={"h2"} id={"bestTitle"}>Pieces <em>treasured</em> in the home</h2>
      <div className={"divider"} aria-hidden={"true"}></div>
    </header>
    <div className={"grid-products"} id={"bestGrid"}>{slots.best}</div>
    <div className={"center-cta rv"}><Link className={"btn btn--ghost"} to={"/shop"}>View all idols</Link></div>
  </div>
</section>

{/* ============ CRAFT STORY ============ */}
<section className={"sec story pattern"} aria-labelledby={"storyTitle"}>
  <div className={"wrap story__grid"}>
    <figure className={"story__frame rv"} id={"storyFrame"}>{slots.story}</figure>
    <div className={"story__copy rv"}>
      <span className={"eyebrow eyebrow--left"}>Heritage & craftsmanship</span>
      <h2 className={"h2"} id={"storyTitle"}>More than art. A timeless expression of <em>devotion</em>.</h2>
      <p className={"story__drop"}>For centuries, sacred forms have been shaped by hand and placed with care at the heart of the home. Divine continues that tradition with modern craft: each sculpture begins as a precise digital design, is printed layer by layer in UV resin, then cleaned, cured and finished by hand.</p>
      <p className={"lede"}>The result is a piece that holds the detail of a master’s chisel and the calm of the form it represents.</p>
      <ol className={"story__steps"}>
        <li><span>I</span><div><h3>Designed with precision</h3><p>Every form is modelled in 3D from traditional iconography.</p></div></li>
        <li><span>II</span><div><h3>Printed in UV resin</h3><p>Fine layers hold the detail of crowns, drapery and ornament.</p></div></li>
        <li><span>III</span><div><h3>Finished by hand</h3><p>Cleaned, cured and inspected before it is packed.</p></div></li>
      </ol>
    </div>
  </div>
</section>

{/* ============ DECORATIVE HERITAGE SHOWCASE ============ */}
<section className={"heritage dark"} id={"heritage"} aria-labelledby={"herTitle"}>
  <div className={"heritage__jali"} aria-hidden={"true"}></div>
  <span className={"heritage__corner c-tl"} aria-hidden={"true"}></span><span className={"heritage__corner c-tr"} aria-hidden={"true"}></span>
  <span className={"heritage__corner c-bl"} aria-hidden={"true"}></span><span className={"heritage__corner c-br"} aria-hidden={"true"}></span>
  <div className={"wrap heritage__in"}>
    <div className={"heritage__col rv"}>
      <span className={"eyebrow eyebrow--left"}>The language of the palace</span>
      <h2 className={"h2"} id={"herTitle"}>The sacred <em>geometry</em> of devotion</h2>
      <p className={"lede"}>Look up in an old Indian palace and you will find a ceiling like this: petals in ever-widening rings, drawn outward from a single point of light.</p>
    </div>
    <div className={"heritage__mandala rv"} aria-hidden={"true"}><img src={"/assets/art/mandala.svg"} alt={""} /></div>
    <div className={"heritage__col rv"}>
      <dl className={"motifs"}>
        <div><dt>The lotus</dt><dd>Rising unstained from the water, the oldest symbol of purity and awakening.</dd></div>
        <div><dt>The mandala</dt><dd>A map of the cosmos, always centred, always returning to the divine.</dd></div>
        <div><dt>The arch</dt><dd>The threshold of the temple: a doorway between the everyday and the sacred.</dd></div>
      </dl>
    </div>
  </div>
</section>

{/* ============ TRUST ============ */}
<section className={"sec trust"} aria-label={"Our promise"}>
  <div className={"lotus-band"} aria-hidden={"true"} style={{"marginTop": "calc(var(--section) * -1)", "marginBottom": "var(--sp-7)"}}></div>
  <div className={"wrap"}><ul className={"trust__grid"} id={"trustGrid"}>{slots.trust}</ul></div>
</section>

{/* ============ VOICES ============ */}
<section className={"sec voices pattern"} aria-labelledby={"voiceTitle"}>
  <div className={"wrap"}>
    <header className={"sec-head rv"}>
      <span className={"eyebrow"}>In their words</span>
      <h2 className={"h2"} id={"voiceTitle"}>Kind words from <em>devotees</em></h2>
      <p className={"lede"}>Placeholder quotes for layout only. Replace with real customer feedback and ratings once reviews are collected.</p>
    </header>
    <div className={"voices__grid"} id={"voiceGrid"}>{slots.voices}</div>
  </div>
</section>

{/* ============ NEWSLETTER ============ */}
<section className={"news dark"} aria-labelledby={"newsTitle"}>
  <div className={"news__mandala"} aria-hidden={"true"}></div>
  <div className={"wrap news__in rv"}>
    <span className={"eyebrow"}>The Divine letter</span>
    <h2 className={"h2"} id={"newsTitle"}>Be first to the <em>new collections</em></h2>
    <p className={"lede"}>Festival edits, new arrivals and the stories behind each form, a few times a year.</p>
    <form className={"field news__form"} data-newsletter={true}><label className={"sr"} htmlFor={"newsEmail"}>Email address</label><input id={"newsEmail"} type={"email"} required={true} placeholder={"Your email address"} /><button type={"submit"}>Subscribe</button></form>
  </div>
</section>


  </>);
}
