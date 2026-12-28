
// Shown while products load, or if the server can't be reached
function LoadingState({ status }) {
  if (status === "error") {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-2xl font-bold text-forest">We couldn't load the products.</p>
        <p className="mt-2 text-ink/60">Please check your connection and refresh the page.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-forest px-6 py-2.5 font-semibold text-cream transition hover:bg-forest-light"
        >
          Try Again
        </button>
      </div>
    );
  }
 
  // Gray placeholder cards that pulse while loading
  return (
    <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading products">
      {[1, 2, 3].map((n) => (
        <div key={n} className="animate-pulse overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
          <div className="aspect-square bg-sand" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-2/3 rounded bg-sand" />
            <div className="h-4 w-1/4 rounded bg-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}
 
export default LoadingState;
 