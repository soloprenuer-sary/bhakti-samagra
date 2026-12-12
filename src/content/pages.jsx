'use client';
import { Link } from '../lib/router.jsx';

export function About(props) {
  return (<>

<section className={"page-hero dark"}>
  <div className={"page-hero__art"} aria-hidden={"true"}></div>
  <div className={"wrap page-hero__in"}>
    <nav aria-label={"Breadcrumb"}><ol className={"crumbs"}><li><Link to={"/"}>Home</Link></li><li aria-current={"page"}>About us</li></ol></nav>
    <h1>About <em>Divine</em></h1>
    <p>A home for devotional art: forms of the deities, shaped with modern craft and placed with care in the quiet corners of the home.</p>
  </div>
</section>

<section className={"sec pattern ab-story"}>
  <div className={"wrap ab-grid"}>
    <div className={"ab-copy"} data-fx={"up"}>
      <span className={"eyebrow eyebrow--left"}>Our story</span>
      <h2 className={"h2"}>Sacred forms, <em>made with care</em></h2>
      <p className={"lede"}>Divine began with a simple wish: that a family could place a beautiful, well-finished idol in its mandir without it costing the earth. Every sculpture starts as a precise digital design drawn from traditional iconography, is printed layer by layer in UV resin, then cleaned, cured and finished by hand.</p>
      <p className={"lede"}>[Founder story, city and year to be added by the owner. VERIFY]</p>
    </div>
    <ol className={"ab-steps"} data-fx={"stagger"}>
      <li><span>I</span><div><h3>Designed with precision</h3><p>Every form is modelled in 3D from traditional iconography, so crowns, drapery and ornament stay true.</p></div></li>
      <li><span>II</span><div><h3>Printed in UV resin</h3><p>Fine layers hold the detail of a master's chisel in a material that is light and durable.</p></div></li>
      <li><span>III</span><div><h3>Finished by hand</h3><p>Cleaned, cured, painted where needed and inspected before it is packed.</p></div></li>
    </ol>
  </div>
</section>
<section className={"sec ab-values dark"}>
  <div className={"wrap"}>
    <header className={"sec-head"} data-fx={"up"}><span className={"eyebrow"}>What we hold to</span><h2 className={"h2"}>Our <em>promise</em></h2></header>
    <ul className={"ab-vals"} data-fx={"stagger"}>
      <li><b>Devotion first</b><p>Forms follow traditional iconography. We never trade reverence for novelty.</p></li>
      <li><b>Honest finish</b><p>What you see in the photographs is what arrives, wrapped to travel safely.</p></li>
      <li><b>Fair pricing</b><p>Quality pieces at prices a family can say yes to.</p></li>
      <li><b>Care after the sale</b><p>A real person answers every question about your piece.</p></li>
    </ul>
  </div>
</section>
<section className={"sec pattern ab-cta"}>
  <div className={"wrap center-cta"} data-fx={"up"}>
    <h2 className={"h2"}>Find the form <em>you pray to</em></h2>
    <p className={"lede"}>Browse every deity and collection.</p>
    <p><Link className={"btn btn--primary"} to={"/shop"}>Explore the collection</Link> <Link className={"btn btn--ghost"} to={"/contact"}>Write to us</Link></p>
  </div>
</section>


  </>);
}

export function Contact(props) {
  return (<>

<section className={"page-hero dark"}>
  <div className={"page-hero__art"} aria-hidden={"true"}></div>
  <div className={"wrap page-hero__in"}>
    <nav aria-label={"Breadcrumb"}><ol className={"crumbs"}><li><Link to={"/"}>Home</Link></li><li aria-current={"page"}>Contact</li></ol></nav>
    <h1>Write to <em>us</em></h1>
    <p>Questions about a piece, an order or a gift? We are glad to help.</p>
  </div>
</section>

<section className={"sec pattern"}>
  <div className={"wrap ct-grid"}>
    <div className={"ct-info"} data-fx={"up"}>
      <span className={"eyebrow eyebrow--left"}>Visit & write</span>
      <h2 className={"h2"}>We would love to <em>hear from you</em></h2>
      <ul className={"ct-list"}>
        <li><b>Studio</b><span>[Studio address to be added]</span></li>
        <li><b>Phone</b><span>[Phone number to be added]</span></li>
        <li><b>Email</b><span>[Support email to be added]</span></li>
        <li><b>Hours</b><span>[Opening hours to be added]</span></li>
      </ul>
    </div>
    <form className={"ct-form"} data-fx={"up"} noValidate={true}>
      <label>Your name<input type={"text"} name={"name"} autoComplete={"name"} required={true} /></label>
      <label>Email<input type={"email"} name={"email"} autoComplete={"email"} required={true} /></label>
      <label>Message<textarea name={"msg"} rows={"5"} required={true}></textarea></label>
      <button className={"btn btn--primary"} type={"submit"}>Send message</button>
      <p className={"ct-note"} role={"status"} id={"ctNote"}>{props.note}This demo form does not send anything yet.</p>
    </form>
  </div>
</section>


  </>);
}

export function Faq(props) {
  return (<>

<div className={"doc"}><h1>Questions and answers</h1>
<details><summary>What are the idols made of?</summary><p>UV resin, designed digitally, 3D printed and finished by hand.</p></details><details><summary>How big are they?</summary><p>Most are about 8 to 10 cm tall. Each product page lists the height.</p></details><details><summary>When will my order be dispatched?</summary><p><span className={"todo"}>[Dispatch time to be confirmed]</span></p></details><details><summary>Which payment methods do you accept?</summary><p><span className={"todo"}>[Payment methods to be confirmed]</span></p></details><details><summary>Can I return an idol?</summary><p>See <Link to={"/returns"}>returns and refunds</Link>.</p></details><details><summary>How do I care for my idol?</summary><p>See <Link to={"/care"}>care for your idol</Link>.</p></details>
</div>

  </>);
}

export function Shipping(props) {
  return (<>

<div className={"doc"}><h1>Shipping information</h1>
<h2>Where we ship</h2><p>Across India. <span className={"todo"}>[Confirm any areas not served]</span></p><h2>Dispatch time</h2><p><span className={"todo"}>[For example, number of working days]</span></p><h2>Delivery time</h2><p><span className={"todo"}>[Typical delivery time by region]</span></p><h2>Shipping charges</h2><p><span className={"todo"}>[Flat fee or free shipping threshold]</span></p><h2>Tracking</h2><p>Courier details are sent once your order ships.</p><h2>Damaged parcel</h2><p>Photograph the parcel and the idol, then <Link to={"/contact"}>write to us</Link> with your order number.</p>
</div>

  </>);
}

export function Returns(props) {
  return (<>

<div className={"doc"}><h1>Returns and refunds</h1>
<h2>Return window</h2><p><span className={"todo"}>[Number of days from delivery]</span></p><h2>What can be returned</h2><p><span className={"todo"}>[Conditions, for example damaged or wrong item]</span></p><h2>How to ask for a return</h2><p><Link to={"/contact"}>Write to us</Link> with your order number and photographs of the item.</p><h2>Refunds</h2><p><span className={"todo"}>[Method and number of days for the refund]</span></p><h2>Cancellations</h2><p><span className={"todo"}>[When an order can be cancelled]</span></p>
</div>

  </>);
}

export function Privacy(props) {
  return (<>

<div className={"doc"}><h1>Privacy policy</h1>
<p className={"notice"}>Draft outline. Have a lawyer review it before the store takes real orders.</p><h2>What we collect</h2><p>Name, email, mobile number and delivery address when you order or write to us.</p><h2>Why we use it</h2><p>To deliver your order, answer you and keep the records the law requires.</p><h2>Who receives it</h2><p>The payment provider and courier that handle your order. <span className={"todo"}>[Name them]</span></p><h2>Stored on your device</h2><p>Your bag, wishlist and recent orders are kept in your browser.</p><h2>Your choices</h2><p>Ask us to see, correct or delete your data through the <Link to={"/contact"}>contact page</Link>.</p><h2>Contact</h2><p><span className={"todo"}>[Business name, address and grievance officer]</span></p>
</div>

  </>);
}

export function Terms(props) {
  return (<>

<div className={"doc"}><h1>Terms of service</h1>
<p className={"notice"}>Draft outline. Have a lawyer review it before the store takes real orders.</p><h2>The seller</h2><p><span className={"todo"}>[Legal business name, address and GSTIN]</span></p><h2>Products</h2><p>Idols are finished by hand, so small differences from the photographs are normal.</p><h2>Prices and payment</h2><p>Prices are in Indian rupees. <span className={"todo"}>[State whether tax is included]</span></p><h2>Orders</h2><p>An order is accepted once we confirm it. We may cancel and refund an order we cannot fulfil.</p><h2>Governing law</h2><p><span className={"todo"}>[Jurisdiction]</span></p>
</div>

  </>);
}

export function Care(props) {
  return (<>

<div className={"doc"}><h1>Care for your idol</h1>
<ul><li>Dust gently with a soft, dry cloth or a soft brush</li><li>Keep away from long direct sunlight and heat</li><li>Keep away from moisture, and do not soak it</li><li>Do not use solvents or abrasive cleaners</li><li>Hold it by the base when you move it</li></ul><h2>Abhishekam and offerings</h2><p>Water, milk or oil may affect the finish. <span className={"todo"}>[Confirm what is safe for your material]</span></p>
</div>

  </>);
}
