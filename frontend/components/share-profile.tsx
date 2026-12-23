"use client";

import { useState } from "react";

export function ShareProfile({ name }: { name: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    const url = window.location.href.split("#")[0];
    setMessage("");
    try {
      if (navigator.share) await navigator.share({ title: name + " | konekta.cv", url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); setMessage("Ligação copiada"); }
      else setMessage(url);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage(url);
    }
  }
  return <div className="profile-share"><button type="button" className="profile-outline" onClick={share}><span aria-hidden="true">↗</span> Partilhar</button>
    {message && <span className="profile-share-message" role="status">{message}</span>}
  </div>;
}
