// 足あとマップ Worker: /api/records は D1 から返し、それ以外は静的ファイルを配信
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/records") {
      const { results } = await env.DB.prepare(
        "SELECT id, name, lat, lng, date, comment, image, category FROM records ORDER BY date DESC, id DESC"
      ).all();
      return Response.json(results);
    }
    return env.ASSETS.fetch(request);
  }
};
