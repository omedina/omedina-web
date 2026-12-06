import Link from "next/link";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        background: "#f7f4ef",
        color: "#1f1d1a",
      }}
    >
      <div style={{ maxWidth: 560, textAlign: "center" }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#a85a3a",
            marginBottom: "0.75rem",
          }}
        >
          omedina-web &middot; In Progress
        </p>
        <h1
          style={{
            fontFamily:
              "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif",
            fontSize: 40,
            fontWeight: 400,
            lineHeight: 1.15,
            margin: "0 0 1rem",
          }}
        >
          Oscar Medina
        </h1>
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.65,
            color: "#5e584f",
            margin: "0 0 2rem",
          }}
        >
          We are exploring 10 human-first design directions before locking in
          the final look and feel for the main site.
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/labs"
            style={{
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              borderRadius: 999,
              background: "#1f1d1a",
              color: "#f7f4ef",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            Open Design Labs (/labs)
          </Link>
          <Link
            href="/labs/01-warm-editorial"
            style={{
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              borderRadius: 999,
              border: "1px solid #d6cdc1",
              color: "#1f1d1a",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            View Option 01 &rarr;
          </Link>
        </div>
      </div>
    </main>
  );
}
