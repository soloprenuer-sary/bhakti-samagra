'use client';
export default function Error({ reset }) {
  return (
    <div className="blank"><h1>The store is not responding</h1><p>Please try again in a moment.</p>
      <button className="btn btn--primary" type="button" onClick={reset}>Try again</button></div>
  );
}
