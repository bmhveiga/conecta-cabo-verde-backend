"use client";

/** Last resort, when even the header and menu cannot load. It replaces the whole document, so it carries its own styles. */
export default function GlobalError() {
  return <html lang="pt"><body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f5f8f6", color: "#15302a", fontFamily: "system-ui, sans-serif" }}>
    <main role="alert" style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: 24, margin: "0 0 8px" }}>Ocorreu um erro</h1>
      <p style={{ margin: "0 0 18px", lineHeight: 1.5 }}>Não foi possível abrir o konekta.cv. Tente novamente dentro de momentos.</p>
      <button type="button" onClick={() => location.reload()} style={{ minHeight: 44, padding: "0 20px", border: 0, borderRadius: 8, background: "#17664d", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" }}>Tentar novamente</button>
    </main>
  </body></html>;
}
