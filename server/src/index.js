// Okoling szerver (Cloudflare Worker) - egyelőre csak életjel
export default {
  async fetch(req) {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    const url = new URL(req.url);
    if (url.pathname === '/health') return new Response(JSON.stringify({ ok: true, v: 1 }), { headers: cors });
    return new Response(JSON.stringify({ ok: true, name: 'okoling-api' }), { headers: cors });
  }
};
