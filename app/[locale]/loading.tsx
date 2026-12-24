// Shown the moment a link is tapped, while the next page is on its way.
export default function Loading() {
  return (
    <main className="loading" aria-busy="true">
      <img src="/art/sprout.png" alt="" />
    </main>
  );
}
