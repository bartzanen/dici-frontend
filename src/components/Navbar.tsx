export default function Navbar() {
  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50">
      <nav
        className="flex items-center gap-10 px-3 py-2 rounded-full"
        style={{
          background: "var(--background-surface)",
          border: "0.5px solid var(--border-subtle)",
        }}
      >
        {["Stub 1", "Stub 2", "Stub 3", "Stub 4", "Stub 5"].map((item) => (
          <button
            key={item}
            className="text-xs px-6 py-2 rounded-full cursor-pointer transition-colors"
            style={{ color: "var(--text-muted)" }}
          >
            {item}
          </button>
        ))}
      </nav>
    </div>
  );
}
