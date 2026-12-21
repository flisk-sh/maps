// A small, read-only MCP server (JSON-RPC 2.0 over HTTP POST, no sessions, no storage of its own), served at POST /mcp.
// The product (tools, prompts, instructions) lives in src/mcp-tools.js; `ctx` carries what the tools need
// (fetch, cache, origins and the route helpers from src/index.js), so tests can inject a fake network.
// 2026-07-28 is stateless: a client asks server/discover first and skips initialize. Older clients still open with
// initialize, so both are served (flisk-sh/gel docs/mcp-connectors.md, "Speak both eras").
export const MODERN_VERSION = '2026-07-28';
const LEGACY_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const PROTOCOL_VERSIONS = [MODERN_VERSION, ...LEGACY_VERSIONS];
const META_VERSION = 'io.modelcontextprotocol/protocolVersion';
const META_SERVER_INFO = 'io.modelcontextprotocol/serverInfo';
/** A deploy can change the tools; an hour keeps the lists cached without hiding changes for long. */
const CACHE_HINT = { ttlMs: 3600 * 1000, cacheScope: 'public' };
export const SERVER_VERSION = '1.0.0';
const CORS = { 'access-control-allow-origin': '*' };
const rpc = (id, result) => ({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...CORS, ...extra } });

export async function handleMcp(request, product, ctx = {}) {
  if (request.method === 'OPTIONS')
    return new Response(null, { status: 204, headers: { ...CORS, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type, mcp-protocol-version, mcp-session-id', 'access-control-max-age': '86400' } });
  if (request.method !== 'POST') return json({ error: 'method_not_allowed', hint: 'POST JSON-RPC 2.0 messages to /mcp' }, 405, { allow: 'POST, OPTIONS' });
  let msg;
  try {
    msg = await request.json();
  } catch {
    return json(fail(null, -32700, 'Parse error'), 400);
  }
  if (!msg || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return json(fail(msg?.id ?? null, -32600, 'Invalid Request'), 400);
  const { id, method, params } = msg;
  if (id === undefined || id === null) return new Response(null, { status: 202, headers: CORS }); // a notification: no reply
  const info = { name: product.serverName, version: SERVER_VERSION };
  // A 2026-07-28 request names its version in _meta (or, failing that, the MCP-Protocol-Version header); its results
  // carry resultType and the server's name. Older clients get plain results.
  const modern = (params?._meta?.[META_VERSION] ?? request.headers.get('mcp-protocol-version')) === MODERN_VERSION;
  const ok = (result) => json(rpc(id, modern ? { resultType: 'complete', ...result, _meta: { [META_SERVER_INFO]: info } } : result));
  const capabilities = { tools: {}, prompts: {} };
  if (method === 'server/discover')
    return json(rpc(id, { resultType: 'complete', supportedVersions: PROTOCOL_VERSIONS, capabilities, instructions: product.instructions, _meta: { [META_SERVER_INFO]: info }, ...CACHE_HINT }));
  if (method === 'initialize') {
    const asked = String(params?.protocolVersion ?? '');
    // the handshake only exists before 2026-07-28, so it agrees on the client's legacy version or the newest legacy one
    return json(rpc(id, { protocolVersion: LEGACY_VERSIONS.includes(asked) ? asked : LEGACY_VERSIONS[0], capabilities, serverInfo: info, instructions: product.instructions }));
  }
  if (method === 'ping') return ok({});
  if (method === 'tools/list') {
    const tools = product.tools.map(({ run, ...t }) => t);
    return ok(modern ? { tools, ...CACHE_HINT } : { tools });
  }
  if (method === 'prompts/list') {
    const prompts = product.prompts.map(({ build, ...p }) => p);
    return ok(modern ? { prompts, ...CACHE_HINT } : { prompts });
  }
  if (method === 'tools/call') {
    const tool = product.tools.find((t) => t.name === params?.name);
    if (!tool) return json(fail(id, -32602, `Unknown tool: ${params?.name}`));
    ctx.onCall?.(tool.name);
    let result;
    try {
      result = await tool.run(params?.arguments && typeof params.arguments === 'object' ? params.arguments : {}, ctx);
    } catch {
      result = { isError: true, content: [{ type: 'text', text: 'Something went wrong while running this tool. Try again.' }] };
    }
    return json(rpc(id, result));
  }
  if (method === 'prompts/get') {
    const prompt = product.prompts.find((p) => p.name === params?.name);
    const args = params?.arguments ?? {};
    const missing = (prompt?.arguments ?? []).filter((a) => a.required && !(typeof args[a.name] === 'string' && args[a.name].trim()));
    if (!prompt || missing.length) return json(fail(id, -32602, `Unknown prompt or missing argument: ${params?.name}`));
    return json(rpc(id, prompt.build(args)));
  }
  return json(fail(id, -32601, `Method not found: ${method}`));
}
