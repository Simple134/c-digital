import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPanelAuth } from "@/lib/supabase/guards";
import type { ClientVideo } from "@/lib/supabase/types";

// Vigencia larga: el cliente puede dejar el video pausado un rato.
const SIGNED_URL_TTL = 4 * 60 * 60;

export async function GET() {
  const { client, reason } = await getPanelAuth();
  if (!client) {
    return NextResponse.json(
      {
        error:
          reason === "sin-sesion"
            ? "Tu sesión expiró. Vuelve a iniciar sesión."
            : "Tu cuenta no está vinculada a ningún cliente.",
      },
      { status: reason === "sin-sesion" ? 401 : 403 },
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("client_videos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("[panel/videos] Error al listar:", error);
    return NextResponse.json({ error: "No se pudo cargar." }, { status: 500 });
  }

  const rows = (data as ClientVideo[]) ?? [];
  const { data: signed } = rows.length
    ? await admin.storage
        .from("client-videos")
        .createSignedUrls(
          rows.map((v) => v.storage_path),
          SIGNED_URL_TTL,
        )
    : { data: [] };
  const urlByPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return NextResponse.json({
    videos: rows.flatMap((v) => {
      const url = urlByPath.get(v.storage_path);
      return url
        ? [
            {
              id: v.id,
              title: v.title,
              description: v.description,
              is_welcome: v.is_welcome,
              url,
            },
          ]
        : [];
    }),
  });
}
