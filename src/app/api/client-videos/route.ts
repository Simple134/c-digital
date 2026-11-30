import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isTeamMember } from "@/lib/supabase/guards";
import type { ClientVideo } from "@/lib/supabase/types";

/**
 * Gestión (del equipo) de los videos tutoriales del panel de cliente. El
 * archivo nunca pasa por aquí (Vercel limita el body a 4.5 MB): el navegador
 * sube directo al bucket privado `client-videos` con una URL firmada de subida.
 */

const BUCKET = "client-videos";
const EXT_BY_MIME: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};
const MAX_BYTES = 500 * 1024 * 1024;
const SIGNED_URL_TTL = 60 * 60;

const unauthorized = () =>
  NextResponse.json({ error: "No autorizado" }, { status: 401 });
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function GET() {
  if (!(await isTeamMember())) return unauthorized();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("client_videos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("[client-videos] Error al listar:", error);
    return NextResponse.json({ error: "No se pudo cargar." }, { status: 500 });
  }

  const rows = (data as ClientVideo[]) ?? [];
  const { data: signed } = rows.length
    ? await admin.storage.from(BUCKET).createSignedUrls(
        rows.map((v) => v.storage_path),
        SIGNED_URL_TTL,
      )
    : { data: [] };
  const urlByPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return NextResponse.json({
    videos: rows.map((v) => ({
      ...v,
      signedUrl: urlByPath.get(v.storage_path) ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  if (!(await isTeamMember())) return unauthorized();

  let body: {
    action?: string;
    fileName?: string;
    contentType?: string;
    size?: number;
    title?: string;
    description?: string;
    storage_path?: string;
    is_welcome?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return bad("JSON inválido");
  }

  const admin = createAdminClient();

  if (body.action === "sign") {
    const ext = EXT_BY_MIME[body.contentType ?? ""];
    if (!ext) return bad("Formato no permitido. Usa MP4, WebM o MOV.");
    const size = Number(body.size);
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) {
      return bad("El video debe pesar entre 1 byte y 500 MB.");
    }
    const path = `videos/${randomUUID()}.${ext}`;
    const { data, error } = await admin.storage
      .from(BUCKET)
      .createSignedUploadUrl(path);
    if (error || !data) {
      console.error("[client-videos] Error al firmar subida:", error);
      return NextResponse.json(
        { error: "No se pudo preparar la subida." },
        { status: 500 },
      );
    }
    return NextResponse.json({ path: data.path, token: data.token });
  }

  if (body.action === "create") {
    const title = String(body.title ?? "").trim();
    const path = String(body.storage_path ?? "");
    // Solo paths que generó "sign": evita registrar objetos ajenos al flujo.
    if (!title || !/^videos\/[0-9a-f-]{36}\.(mp4|webm|mov)$/.test(path)) {
      return bad("Faltan el título o el archivo.");
    }
    if (body.is_welcome) {
      const { error } = await admin
        .from("client_videos")
        .update({ is_welcome: false })
        .eq("is_welcome", true);
      if (error) return failSave(error);
    }
    const { error } = await admin.from("client_videos").insert({
      title,
      description: String(body.description ?? "").trim() || null,
      storage_path: path,
      is_welcome: Boolean(body.is_welcome),
    });
    if (error) {
      await admin.storage.from(BUCKET).remove([path]);
      return failSave(error);
    }
    return NextResponse.json({ ok: true });
  }

  return bad("Acción no válida");
}

export async function PATCH(request: NextRequest) {
  if (!(await isTeamMember())) return unauthorized();

  let body: {
    id?: string;
    title?: string;
    description?: string | null;
    is_welcome?: boolean;
    sort_order?: number;
  };
  try {
    body = await request.json();
  } catch {
    return bad("JSON inválido");
  }
  if (!body.id) return bad("Falta id");

  const patch: Record<string, unknown> = {};
  if (body.title !== undefined) {
    const title = body.title.trim();
    if (!title) return bad("El título no puede estar vacío.");
    patch.title = title;
  }
  if (body.description !== undefined) {
    patch.description = body.description?.trim() || null;
  }
  if (body.is_welcome !== undefined)
    patch.is_welcome = Boolean(body.is_welcome);
  if (body.sort_order !== undefined) {
    if (!Number.isInteger(body.sort_order)) return bad("Orden inválido.");
    patch.sort_order = body.sort_order;
  }
  if (!Object.keys(patch).length) return bad("Nada que actualizar");

  const admin = createAdminClient();
  if (patch.is_welcome) {
    const { error } = await admin
      .from("client_videos")
      .update({ is_welcome: false })
      .eq("is_welcome", true)
      .neq("id", body.id);
    if (error) return failSave(error);
  }
  const { error } = await admin
    .from("client_videos")
    .update(patch)
    .eq("id", body.id);
  if (error) return failSave(error);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  if (!(await isTeamMember())) return unauthorized();

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return bad("Falta id");

  const admin = createAdminClient();
  const { data: row } = await admin
    .from("client_videos")
    .select("id, storage_path")
    .eq("id", id)
    .maybeSingle();
  if (!row)
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const { error } = await admin.from("client_videos").delete().eq("id", row.id);
  if (error) return failSave(error);
  // Si el objeto no se borra queda huérfano pero invisible: no bloquea.
  await admin.storage.from(BUCKET).remove([row.storage_path]);
  return NextResponse.json({ ok: true });
}

function failSave(error: unknown) {
  console.error("[client-videos] Error al guardar:", error);
  return NextResponse.json({ error: "No se pudo guardar." }, { status: 500 });
}
