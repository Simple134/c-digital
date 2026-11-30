"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { createClient } from "@/lib/supabase/client";
import type { ClientVideo } from "@/lib/supabase/types";

type Supabase = ReturnType<typeof createClient>;
type AdminVideo = ClientVideo & { signedUrl: string | null };

const MAX_BYTES = 500 * 1024 * 1024;
const MIMES = ["video/mp4", "video/webm", "video/quicktime"];

async function api(method: string, body?: unknown, query = "") {
  const res = await fetch(`/api/client-videos${query}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Algo salió mal.");
  return data;
}

export default function Tutoriales({ supabase }: { supabase: Supabase }) {
  const [videos, setVideos] = useState<AdminVideo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isWelcome, setIsWelcome] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setVideos((await api("GET")).videos);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!title.trim()) return setError("Ponle un título al video.");
    if (!file) return setError("Elige un archivo de video.");
    if (!MIMES.includes(file.type)) {
      return setError("Formato no permitido. Usa MP4, WebM o MOV.");
    }
    if (file.size > MAX_BYTES) {
      return setError(
        "El video pesa más de 500 MB. Comprímelo e inténtalo de nuevo.",
      );
    }
    setUploading(true);
    await run(async () => {
      const { path, token } = await api("POST", {
        action: "sign",
        fileName: file.name,
        contentType: file.type,
        size: file.size,
      });
      const { error: upErr } = await supabase.storage
        .from("client-videos")
        .uploadToSignedUrl(path, token, file);
      if (upErr) throw new Error("No se pudo subir el video.");
      await api("POST", {
        action: "create",
        title,
        description,
        storage_path: path,
        is_welcome: isWelcome,
      });
      setTitle("");
      setDescription("");
      setIsWelcome(false);
      if (fileRef.current) fileRef.current.value = "";
    });
    setUploading(false);
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form onSubmit={upload} style={s.card}>
        <label style={s.field}>
          <span style={s.label}>Título</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={s.input}
            disabled={uploading}
          />
        </label>
        <label style={s.field}>
          <span style={s.label}>Descripción</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            style={s.input}
            disabled={uploading}
          />
        </label>
        <label style={s.field}>
          <span style={s.label}>Video (MP4, WebM o MOV, máx. 500 MB)</span>
          <input
            ref={fileRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            style={s.input}
            disabled={uploading}
          />
        </label>
        <label
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            fontSize: 14,
          }}
        >
          <input
            type="checkbox"
            checked={isWelcome}
            onChange={(e) => setIsWelcome(e.target.checked)}
            disabled={uploading}
          />
          Video de bienvenida
        </label>
        <div>
          <button type="submit" style={s.primaryBtn} disabled={uploading}>
            {uploading ? "Subiendo…" : "Subir video"}
          </button>
        </div>
      </form>

      {error && <div style={s.errorBox}>{error}</div>}

      {!videos ? (
        <p style={s.muted}>Cargando…</p>
      ) : videos.length === 0 ? (
        <p style={s.muted}>Aún no hay videos.</p>
      ) : (
        videos.map((v) => (
          <article key={v.id} style={s.card}>
            {editingId === v.id ? (
              <form
                style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    await api("PATCH", { id: v.id, title: editTitle });
                    setEditingId(null);
                  });
                }}
              >
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  style={{ ...s.input, flex: 1, minWidth: 200 }}
                  autoFocus
                />
                <button type="submit" style={s.primaryBtn}>
                  Guardar
                </button>
                <button
                  type="button"
                  style={s.ghostBtn}
                  onClick={() => setEditingId(null)}
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <h3 style={{ margin: 0, fontSize: 17 }}>{v.title}</h3>
                {v.is_welcome && <span style={s.tag}>Bienvenida</span>}
              </div>
            )}
            {v.description && <p style={s.muted}>{v.description}</p>}
            {v.signedUrl ? (
              <video
                src={v.signedUrl}
                controls
                preload="metadata"
                style={{
                  width: "100%",
                  maxHeight: 360,
                  background: "#000",
                  borderRadius: 8,
                }}
              />
            ) : (
              <p style={s.muted}>No se pudo generar la vista previa.</p>
            )}
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <button
                style={s.secondaryBtn}
                onClick={() => {
                  setEditingId(v.id);
                  setEditTitle(v.title);
                }}
              >
                Editar título
              </button>
              <button
                style={s.secondaryBtn}
                onClick={() =>
                  run(() =>
                    api("PATCH", { id: v.id, is_welcome: !v.is_welcome }),
                  )
                }
              >
                {v.is_welcome
                  ? "Quitar de bienvenida"
                  : "Marcar como bienvenida"}
              </button>
              {confirmId === v.id ? (
                <>
                  <span style={s.muted}>¿Eliminar este video?</span>
                  <button
                    style={s.dangerBtn}
                    onClick={() =>
                      run(async () => {
                        await api("DELETE", undefined, `?id=${v.id}`);
                        setConfirmId(null);
                      })
                    }
                  >
                    Sí, eliminar
                  </button>
                  <button style={s.ghostBtn} onClick={() => setConfirmId(null)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button style={s.dangerBtn} onClick={() => setConfirmId(v.id)}>
                  Eliminar
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}

const s: Record<string, CSSProperties> = {
  card: {
    background: "#121212",
    border: "1px solid #232323",
    borderRadius: 10,
    padding: 16,
    display: "grid",
    gap: 12,
  },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: {
    color: "#888",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  input: {
    background: "#0e0e0e",
    border: "1px solid #2a2a2a",
    borderRadius: 8,
    color: "#fff",
    padding: "10px 12px",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  primaryBtn: {
    background: "#fff",
    color: "#000",
    border: "none",
    borderRadius: 8,
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryBtn: {
    background: "#161616",
    color: "#ddd",
    border: "1px solid #2a2a2a",
    borderRadius: 8,
    padding: "8px 12px",
    cursor: "pointer",
  },
  ghostBtn: {
    background: "transparent",
    color: "#aaa",
    border: "1px solid #2a2a2a",
    borderRadius: 8,
    padding: "8px 12px",
    cursor: "pointer",
  },
  dangerBtn: {
    background: "transparent",
    color: "#ff8080",
    border: "1px solid #5c1f1f",
    borderRadius: 8,
    padding: "8px 12px",
    cursor: "pointer",
  },
  tag: {
    fontSize: 10,
    fontWeight: 700,
    color: "#0a0a0a",
    background: "#00e5a0",
    borderRadius: 20,
    padding: "2px 8px",
  },
  muted: { margin: 0, color: "#888", fontSize: 13 },
  errorBox: {
    color: "#ff9d9d",
    background: "#2a0f0f",
    border: "1px solid #5c1f1f",
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
  },
};
