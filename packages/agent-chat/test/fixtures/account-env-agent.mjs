// A minimal ACP agent that reports, as its only model, the folders it was started with.
if (process.argv.includes('--version')) { process.stdout.write('1.20.0\n'); process.exit(0); }
let buffer = '';
const send = message => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, end); buffer = buffer.slice(end + 1);
    if (!line.trim()) continue;
    const { id, method } = JSON.parse(line);
    const result = value => send({ id, result: value });
    if (method === 'initialize') result({ protocolVersion: 1, authMethods: [], agentCapabilities: { loadSession: true, mcpCapabilities: { http: true } } });
    else if (method === 'session/new') result({ sessionId: 's1', models: { currentModelId: 'env', availableModels: [{ modelId: 'env', name: JSON.stringify({ home: process.env.HOME ?? null, data: process.env.XDG_DATA_HOME ?? null, gemini: process.env.GEMINI_HOME ?? null }) }] } });
    else if (id !== undefined) result({});
  }
});
