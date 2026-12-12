'use client';
import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import * as content from '../content/pages.jsx';

export const About = () => <content.About />;

export function Contact() {
  const [note, setNote] = useState('');
  const submit = (e) => {
    if (!e.target.matches('form.ct-form')) return;
    e.preventDefault();
    setNote(e.target.checkValidity() ? 'Thank you. This demo form does not send anything yet.' : 'Please fill in your name, a valid email and a message.');
  };
  return <div onSubmit={submit}><content.Contact note={note} /></div>;
}

export function Info({ name }) {
  const C = content[name[0].toUpperCase() + name.slice(1)];
  return <C />;
}

export const NotFound = () => (
  <div className="blank"><img src="/assets/art/lotus-mark.svg" alt="" width="64" height="64" /><h1>Page not found</h1><p>The page you are looking for may have moved.</p><Link className="btn btn--primary" to="/shop">Explore the collection</Link></div>
);
