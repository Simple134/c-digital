"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Video de bienvenida del primer acceso. Cerrarlo (botón, click fuera,
 * Escape) o terminar el video lo marca como visto, una sola vez.
 */
export default function WelcomeVideoModal({
  video,
}: {
  video: { title: string; url: string };
}) {
  const [open, setOpen] = useState(true);
  const marked = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  function dismiss() {
    if (!marked.current) {
      marked.current = true;
      // Si falla, el modal reaparece en la próxima visita: aceptable.
      fetch("/api/panel/welcome-video", { method: "POST" }).catch(() => {});
    }
    setOpen(false);
  }

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div style={styles.overlay} onClick={dismiss}>
      <div
        style={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={styles.title}>{video.title}</h3>
        <video
          src={video.url}
          controls
          playsInline
          preload="metadata"
          onEnded={dismiss}
          style={styles.video}
        />
        <div style={styles.foot}>
          <span style={styles.note}>Puedes volver a verlo en Tutoriales</span>
          <button ref={closeRef} onClick={dismiss} style={styles.closeBtn}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 60,
  },
  modal: {
    background: "#141414",
    border: "1px solid #2a2a2a",
    borderRadius: 14,
    padding: 20,
    width: "min(840px, 100%)",
    maxHeight: "90vh",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  title: { margin: 0, fontSize: 17, fontWeight: 600 },
  video: {
    width: "100%",
    maxHeight: "65vh",
    background: "#000",
    borderRadius: 8,
  },
  foot: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
  },
  note: { fontSize: 12, color: "#888" },
  closeBtn: {
    fontSize: 13,
    fontWeight: 600,
    color: "#0a0a0a",
    background: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "9px 16px",
    cursor: "pointer",
  },
};
