# Changelog

## 0.3.6-r3.1 — experimental public stability release

Based on upstream Vibe MCP v0.3.6 (12350353a213ef526396a2a88e57335fd5d1226f).

- src/connection.ts: Windows-safe ESM daemon path, handshake timeout error handling, protocol-level ping/pong watchdog, exponential reconnect backoff with jitter, single-flight timers, reset after stable pong traffic.
- src/relay.ts: conservative replay, session matching, stale response suppression, diagnostics, ESM filesystem/spawn fixes, UUID log redaction and basic WebSocket Origin restrictions.
- src/server.ts: loopback-only local HTTP binding.
- src/cli.ts: distinct command and local bridge instructions.
- package.json and lockfile: distinct package identity, Node 22+, dependency security updates, no default third-party DevTools fallback dependency; npm publishing disabled.
- New regression and integration tests, isolated CI, source and package documentation.
- Excludes upstream registry publication workflows, proprietary extension, hosted server, personal configuration and live profiles.

Known limitations: no cross-user authentication on local relay; no exactly-once semantics for mutations; no guarantee that vendor-hosted relay obeys local replay policy; no independent fix to vendor browser extension. Long-duration availability and real extension compatibility for this public package are not established by hermetic tests.


- src/chrome-use-connection.ts: explicitly reports Windows direct DevTools mode unavailable instead of hanging on Unix-socket startup.
