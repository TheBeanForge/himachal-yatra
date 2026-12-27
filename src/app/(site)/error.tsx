'use client';
export default function Err({ reset }: { reset: () => void }) { return <><section className="hero plain"><div className="in"><h1>Something went wrong</h1></div></section><section className="sec stack"><p className="lead">Please try again in a minute.</p><p><button className="btn" onClick={reset}>Try again</button></p></section></>; }
