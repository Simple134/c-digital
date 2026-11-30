"use client";

import { useEffect, useState } from "react";

type PanelVideo = {
  id: string;
  title: string;
  description: string | null;
  is_welcome: boolean;
  url: string;
};

export default function TutorialesSection() {
  const [videos, setVideos] = useState<PanelVideo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/panel/videos")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setVideos(data.videos);
      })
      .catch((e: Error) =>
        setError(e.message || "No se pudieron cargar los tutoriales."),
      );
  }, []);

  return (
    <section style={styles.section}>
      <h2 style={styles.h2}>Tutoriales</h2>
      {error ? (
        <p style={styles.error}>{error}</p>
      ) : !videos ? (
        <p style={styles.muted}>Cargando…</p>
      ) : videos.length === 0 ? (
        <p style={styles.muted}>Aún no hay tutoriales</p>
      ) : (
        videos.map((v) => (
          <article key={v.id} style={styles.card}>
            <div style={styles.head}>
              <h3 style={styles.title}>{v.title}</h3>
              {v.is_welcome && <span style={styles.tag}>Bienvenida</span>}
            </div>
            {v.description && <p style={styles.desc}>{v.description}</p>}
            <video
              src={v.url}
              controls
              playsInline
              preload="metadata"
              style={styles.video}
            />
          </article>
        ))
      )}
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  section: { display: "flex", flexDirection: "column", gap: 14 },
  h2: {
    margin: "0 0 6px",
    fontSize: 20,
    fontWeight: 600,
    textTransform: "none",
    letterSpacing: -0.3,
  },
  card: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: 10,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    minWidth: 0,
  },
  head: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  title: { margin: 0, fontSize: 15, fontWeight: 600 },
  tag: {
    fontSize: 10,
    fontWeight: 700,
    color: "#0a0a0a",
    background: "#00e5a0",
    borderRadius: 20,
    padding: "2px 8px",
  },
  desc: { margin: 0, fontSize: 13, color: "#999", lineHeight: 1.5 },
  video: { width: "100%", background: "#000", borderRadius: 8 },
  muted: { margin: 0, fontSize: 13, color: "#888" },
  error: { margin: 0, fontSize: 13, color: "#ff9d9d" },
};
