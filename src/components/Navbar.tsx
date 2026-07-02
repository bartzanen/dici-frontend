export default function Navbar() {
  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50 pointer-events-none">
      <nav
        className="flex items-center gap-1 px-2 py-1.5 rounded-full pointer-events-auto"
        style={{
          background: "var(--background-surface)",
          border: "0.5px solid var(--border-subtle)",
          boxShadow: "0 4px 24px rgba(0, 0, 0, 0.3)",
        }}
      >
        <span
          className="text-sm font-medium px-4 select-none"
          style={{ color: "var(--accent)" }}
        >
          Dici
        </span>
        {["Stub 1", "Stub 2", "Stub 3", "Stub 4", "Stub 5"].map((item) => (
          <button
            key={item}
            type="button"
            className="nav-link text-xs px-4 py-2 rounded-full cursor-pointer"
          >
            {item}
          </button>
        ))}
      </nav>
    </div>
  );
}
