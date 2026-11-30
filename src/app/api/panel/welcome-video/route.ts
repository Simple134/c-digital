import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPanelAuth } from "@/lib/supabase/guards";

/** Marca el video de bienvenida como visto para el contacto de la sesión. */
export async function POST() {
  const { contact, reason } = await getPanelAuth();
  if (!contact) {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: reason === "sin-sesion" ? 401 : 403 },
    );
  }

  const { error } = await createAdminClient()
    .from("client_contacts")
    .update({ welcome_video_seen_at: new Date().toISOString() })
    .eq("id", contact.id);
  if (error) {
    console.error("[panel/welcome-video] Error al marcar:", error);
    return NextResponse.json({ error: "No se pudo guardar." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
