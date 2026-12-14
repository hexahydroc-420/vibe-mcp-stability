# Vibe MCP Stability

Vibe MCP v0.3.6を基にした非公式の安定化版です。公式ブラウザ拡張機能は別途導入してください。公式サービスと提携していません。

## 導入

Node.js 22以上、npm、Gitを用意します。

```sh
git clone https://github.com/hexahydroc-420/vibe-mcp-stability.git
cd vibe-mcp-stability
npm ci
npm run build
node dist/cli.js --help
```

MCPクライアントには command を node、args を絶対パスの dist/cli.js と start に設定してください。Windowsではパスの区切りをJSONとして適切にエスケープするか、スラッシュを使用します。

ローカルHTTPの場合：

```sh
node dist/cli.js start --transport http --host 127.0.0.1 --http-port 8788
```

MCP接続先は http://127.0.0.1:8788/mcp です。標準ポート19888/19889の既存リレーとは同時稼働できません。独立試験には VIBE_MCP_AGENT_PORT、VIBE_MCP_EXTENSION_PORT、VIBE_MCP_STATE_DIR を個別指定してください。

リモート利用は公式拡張機能のリモート設定を有効化し、利用者自身の接続URLを環境変数 VIBE_REMOTE_URL に設定します。URL・UUIDはパスワード相当です。公開、共有、コミットは禁止です。

## 改善範囲

WebSocket死活監視、指数バックオフ、再接続タイマー競合抑制、読み取り系要求の限定再送、変更操作の結果不明通知、応答分離、診断機能、Windowsのパス互換性、依存関係の更新。

本版はMCPクライアントとローカルリレーのみを改修しています。公式拡張機能本体のハートビートの変更や公式クラウドサーバーの変更は含みません。ローカルHTTP・WebSocketは認証済みの公開APIではないため、インターネットやLANに直接公開しないでください。

GitHub Releasesのtarballを使用する場合はSHA256を確認し、npm install -g でローカルファイルをインストールできます。npm公式レジストリには未公開です。

試験: npm test / npm audit --omit=dev 。長時間・実ブラウザ・公式リレーの全条件での安定性は保証しません。


WindowsのDevTools直接接続モードは非対応です。拡張機能リレーを使用してください。
