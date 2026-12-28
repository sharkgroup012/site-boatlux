"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { enviarIndexNow } from "@/lib/indexnow";

export async function avisarBuscadores(slugs: string[]): Promise<void> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;

  // O sitemap é gerado no deploy; sem isto, embarcação nova não entra nele.
  revalidatePath("/sitemap.xml");

  const paginas = [...new Set(slugs.filter(Boolean))].map(
    (slug) => `/embarcacoes/${encodeURIComponent(slug)}`
  );

  // A home e as cotas listam embarcações, então mudam junto.
  after(() => enviarIndexNow(["/", "/cotas", ...paginas]));
}
