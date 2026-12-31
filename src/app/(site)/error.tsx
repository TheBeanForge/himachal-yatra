'use client';

export default function Err({ reset }: { reset: () => void }) {
  return (
    <>
      <section className="page-sec stack !mt-8">
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <p className="lead">Please try again in a minute.</p>
        <p>
          <button className="btn" onClick={reset}>
            Try again
          </button>
        </p>
      </section>
    </>
  );
}
