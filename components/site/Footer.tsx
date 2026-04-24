export function Footer() {
  return (
    <footer className="border-t border-neutral-800 mt-10">
      <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-neutral-400">
        © {new Date().getFullYear()} CHAPLIN. Усі права захищено.
      </div>
    </footer>
  );
}
