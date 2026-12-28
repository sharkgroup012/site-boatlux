import { BASE_URL } from "./constants";

// Chave pública do IndexNow: precisa ser igual ao conteúdo de public/<chave>.txt
const INDEXNOW_KEY = "2435f423225d32ab3ed91083452b966c";

// Avisa o Bing (e outros buscadores do IndexNow) que estas páginas mudaram.
export async function enviarIndexNow(caminhos: string[]): Promise<void> {
  // Só o site publicado avisa; ambiente local e previews não enviam nada.
  if (process.env.VERCEL_ENV !== "production") return;

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(BASE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: caminhos.map((caminho) => `${BASE_URL}${caminho}`),
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) console.error("IndexNow recusou o envio:", res.status);
  } catch (error) {
    console.error("Falha ao avisar o IndexNow:", error);
  }
}
