// 足あとマップ Worker: /api/records と /img/<id> は D1 から返し、それ以外は静的ファイルを配信
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/records") {
      const { results } = await env.DB.prepare(
        "SELECT id, name, lat, lng, date, comment, image, category FROM records ORDER BY date DESC, id DESC"
      ).all();
      return Response.json(results);
    }
    const imgMatch = url.pathname.match(/^\/img\/(\d+)$/);
    if (imgMatch) {
      const id = Number(imgMatch[1]);
      const meta = await env.DB.prepare(
        "SELECT content_type FROM photos_meta WHERE record_id = ?"
      ).bind(id).first();
      if (!meta) return new Response("not found", { status: 404 });
      const { results } = await env.DB.prepare(
        "SELECT chunk FROM photos_chunks WHERE record_id = ? ORDER BY seq"
      ).bind(id).all();
      if (!results.length) return new Response("not found", { status: 404 });
      const b64 = results.map((r) => r.chunk).join("");
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new Response(bytes, {
        headers: {
          "Content-Type": meta.content_type,
          "Cache-Control": "public, max-age=86400",
        },
      });
    }
    return env.ASSETS.fetch(request);
  }
};
