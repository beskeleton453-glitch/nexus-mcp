export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const expected = env.NEXUS_CONNECT_CODE || "nx_5VvfGm1bwCpNIfkJtdbtd8ZiK11sIwfAntxSKvMj";
    const prefix = "/api/mcp/";
    if (!url.pathname.startsWith(prefix)) {
      return new Response(JSON.stringify({ ok: true, service: "nexus-mcp-relay" }), {
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    const token = url.pathname.slice(prefix.length).trim();
    if (token !== expected) {
      return new Response(JSON.stringify({ error: "Invalid Connect Code" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    if (request.method === "GET") {
      return new Response(JSON.stringify({ ok: true, protocol: "mcp", server: "nexus-studio" }), {
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    let body = {};
    try { body = await request.json(); } catch (_) {}
    const id = body.id ?? null;
    const method = body.method || "";

    if (method === "initialize") {
      return new Response(JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "nexus-studio", version: "1.0.0" },
        },
      }), { headers: { "Content-Type": "application/json", ...cors } });
    }

    if (method === "tools/list") {
      return new Response(JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            {
              name: "ping",
              description: "Check Nexus MCP server status",
              inputSchema: { type: "object", properties: {} },
            },
          ],
        },
      }), { headers: { "Content-Type": "application/json", ...cors } });
    }

    if (method === "tools/call") {
      return new Response(JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: "Nexus MCP server dang hoat dong." }],
        },
      }), { headers: { "Content-Type": "application/json", ...cors } });
    }

    return new Response(JSON.stringify({ jsonrpc: "2.0", id, result: {} }), {
      headers: { "Content-Type": "application/json", ...cors },
    });
  },
};
