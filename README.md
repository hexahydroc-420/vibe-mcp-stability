# Vibe MCP Stability

Unofficial, independently maintained stability fork of [Vibe MCP v0.3.6](https://github.com/VibeTechnologies/vibe-mcp/tree/v0.3.6). Apache-2.0. This project is not affiliated with Vibe Technologies.

## Scope

- WebSocket ping/pong monitoring on remote MCP clients; reconnect backoff with jitter and a single timer.
- Safe-by-default replay on extension socket replacement: only a small, explicit allowlist of read-only tools. Mutating or unknown operations return an unknown-outcome error; inspect browser state before retrying.
- Session-bound replies, stale-result suppression, local relay health counters.
- Windows-safe ESM daemon paths, loopback-only HTTP listener, basic WebSocket Origin checks, refreshed dependencies.

The original Vibe browser extension is required separately. No extension binary or source, hosted relay server, personal profile, browser state, gateway credentials or user-specific configuration is distributed. This fork cannot fix the vendor-hosted server or extension's internal heartbeat logic. The official hosted HTTP endpoint still runs vendor code.

## Quick start

Requirements: Node.js 22 or newer, npm, Git, and the separately installed official Vibe extension for extension-relay mode.

```sh
git clone https://github.com/hexahydroc-420/vibe-mcp-stability.git
cd vibe-mcp-stability
npm ci
npm run build
node dist/cli.js --help
```

Configure the official extension's local MCP mode as documented upstream. The default local ports are 19888 (agent) and 19889 (extension). Stop any existing **upstream** relay only after completing in-flight work; two daemons must not share ports or a PID file. For an isolated test, set unique VIBE_MCP_AGENT_PORT, VIBE_MCP_EXTENSION_PORT and VIBE_MCP_STATE_DIR before starting, and configure the extension to the same extension port.

For an MCP client that accepts a stdio server, point its configuration at the absolute path to this checkout's compiled CLI:

```json
{
  "mcpServers": {
    "vibe-stability": {
      "command": "node",
      "args": ["/absolute/path/to/vibe-mcp-stability/dist/cli.js", "start"]
    }
  }
}
```

On Windows use an absolute path with JSON-escaped backslashes, or forward slashes.

Local Streamable HTTP instead of stdio:

```sh
node dist/cli.js start --transport http --host 127.0.0.1 --http-port 8788
```

Point a local MCP client at http://127.0.0.1:8788/mcp. The local MCP and WebSocket listeners are **not authentication boundaries**. Do not publish these ports on LAN or Internet.

Remote mode is opt-in: configure the Vibe extension's remote mode and set the process environment variable VIBE_REMOTE_URL securely to your own connector URL or UUID. Start the local MCP client as above. The remote credential is effectively a password; never commit it, log it, put it into an AI prompt, or share it. Non-loopback remote connections require TLS. See [SECURITY.md](SECURITY.md).

For a release archive, download the .tgz asset from [Releases](https://github.com/hexahydroc-420/vibe-mcp-stability/releases), verify its SHA256 against the release notes, then install the local file with npm (e.g. npm install -g ./vibe-mcp-stability-0.3.6-r3.1.tgz). The resulting commands are vibe-mcp-stability and vibe-browser-stability. There is no public npm registry publication.

## Tests

```sh
npm test
npm audit --omit=dev
```

Tests use fake extensions/relays, isolated ports and test state. They do not require a live vendor credential. Run real-browser integration only with a disposable profile. Short successful tests do not establish long-duration availability.

The built-in upstream DevTools mode is experimental on Unix-like systems and explicitly unavailable on Windows (the upstream proxy uses Unix sockets). Use the extension relay on Windows. The the optional third-party chrome-devtools-mcp fallback is not installed by default. Its compatibility after a separate install is not supported by this release.

## Diagnostics

The local relay's list_sessions response contains relayHealth: agentCount, extensionCount, pendingCount, oldestPendingMs, revision. The oldestPendingMs counter measures time since the last send, not total operation age. Ping/pong confirms transport liveness, not successful browser-tool execution.

## License and provenance

See LICENSE and NOTICE. Upstream baseline commit: 12350353a213ef526396a2a88e57335fd5d1226f. See CHANGELOG.md for modifications and limitations. Upstream trademarks are used only to identify compatibility.

[日本語の導入手順](README.ja.md)

