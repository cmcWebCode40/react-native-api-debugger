# React Native API Debugger

A comprehensive network debugging tool for React Native applications. Monitor, inspect, and debug HTTP requests and WebSocket connections with a unified tabbed overlay interface.

[![npm version](https://img.shields.io/npm/v/react-native-api-debugger)](https://www.npmjs.com/package/react-native-api-debugger)
[![downloads](https://img.shields.io/npm/dm/react-native-api-debugger)](https://www.npmjs.com/package/react-native-api-debugger)
[![license](https://img.shields.io/npm/l/react-native-api-debugger)](https://github.com/cmcWebCode40/react-native-api-debugger/blob/main/LICENSE)

<img src="demo/lib-demo.gif" alt="React Native API Debugger Demo" width="300" />

## Features

### HTTP Debugging
- **Network Interception** - Automatically captures all `fetch()` and `XMLHttpRequest` calls
- **Request Details** - View headers, body, response, timing, and status codes
- **Copy URL Parts** - Copy the full endpoint URL, or just the base URL, resource path, or query parameters
- **cURL Export** - Copy requests as cURL commands
- **Advanced Filtering** - Filter by status code (2xx, 3xx, 4xx, 5xx), search by URL/method/body
- **Export Logs** - Export to HAR, Postman Collection, or JSON formats
- **Request Replay** - Re-execute captured requests with optional modifications
- **Slow Request Detection** - Visual indicator for requests exceeding threshold
- **Sensitive Data Redaction** - Detect and mask sensitive headers and body fields

### WebSocket Debugging
- **WebSocket Interception** - Automatically captures all WebSocket connections
- **Connection Monitoring** - Track connection state (connecting, open, closing, closed)
- **Message Logging** - View sent and received messages with timestamps
- **Message Filtering** - Filter by direction (sent/received) or search by content
- **Binary Support** - Handles text and binary message types
- **Connection Metrics** - Track message counts, bytes transferred, and connection duration
- **Live Indicators** - Visual indicators for active connections

### General
- **Unified Interface** - Tabbed modal with HTTP and WebSocket views
- **Draggable Overlay** - Floating button that can be positioned anywhere on screen
- **Dark/Light Theme** - Toggle between themes
- **Individual Log Deletion** - Remove specific entries without clearing all logs
- **Device Shake Support** - Shake to show/hide the debugger
- **TypeScript Support** - Full type definitions included

## Installation

```bash
npm install react-native-api-debugger

# or
yarn add react-native-api-debugger

```

### Optional Peer Dependencies

Install only what you need:

| Package | Required For |
|---------|--------------|
| `react-native-svg` (Recommended) | SVG icons (falls back to text icons) |
| `react-native-gesture-handler` | Draggable floating button |
| `react-native-reanimated` | Smooth drag animations |
| `react-native-worklets` | Required by `react-native-reanimated` 4.x |
| `react-native-shake` | Device shake detection |
| `@react-native-clipboard/clipboard` | Copy to clipboard |

> **All peer dependencies are optional.** The core debugger works with none of them installed and degrades gracefully: text icons instead of SVG, a static button instead of a draggable one, and a "copy not enabled" state instead of clipboard access. Install only the features you want.

```bash
# For draggable button (Reanimated 4 also needs react-native-worklets)
npm install react-native-gesture-handler react-native-reanimated react-native-worklets

# For device shake
npm install react-native-shake

# For clipboard
npm install @react-native-clipboard/clipboard

# For SVG icons (optional - text fallback available)
npm install react-native-svg
```

> **Reanimated 4.x** (used by Expo SDK 54+ / React Native 0.86+) also requires `react-native-worklets`. On Expo SDK 54+ the Worklets Babel plugin is added automatically by `babel-preset-expo` - do not add it manually. For Expo SDK ≤ 53, use `react-native-reanimated` version 3.x.x.

---

## Quick Setup

### 1. Basic Usage (HTTP Only)

```tsx
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { networkLogger, NetworkLoggerOverlay } from 'react-native-api-debugger';

export default function App() {
  useEffect(() => {
    networkLogger.setupInterceptor();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Your app content */}
      
      <NetworkLoggerOverlay
        networkLogger={networkLogger}
        draggable={false}
        enableDeviceShake={false}
        useCopyToClipboard={false}
      />
    </View>
  );
}
```

### 2. Full Setup (HTTP + WebSocket)

Use `NetworkLoggerOverlay` with `enableWebSocket={true}` for the unified tabbed interface.

```tsx
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { 
  networkLogger, 
  webSocketLogger, 
  NetworkLoggerOverlay 
} from 'react-native-api-debugger';

export default function App() {
  useEffect(() => {
    // Setup HTTP interceptor
    networkLogger.setupInterceptor();
    
    // Setup WebSocket interceptor
    webSocketLogger.setupInterceptor();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Your app content */}
      
      <NetworkLoggerOverlay
        networkLogger={networkLogger}
        webSocketLogger={webSocketLogger}
        enableWebSocket={true}
        draggable={false}
      />
    </View>
  );
}
```

### 3. With Draggable Button

Requires `react-native-gesture-handler` and `react-native-reanimated` (plus `react-native-worklets` when using Reanimated 4).

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { 
  networkLogger, 
  webSocketLogger, 
  NetworkLoggerOverlay 
} from 'react-native-api-debugger';

export default function App() {
  useEffect(() => {
    networkLogger.setupInterceptor();
    webSocketLogger.setupInterceptor();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Your app content */}
      
      <NetworkLoggerOverlay
        networkLogger={networkLogger}
        webSocketLogger={webSocketLogger}
        enableWebSocket={true}
        draggable={true}
      />
    </GestureHandlerRootView>
  );
}
```

### 4. Full Featured Setup

```tsx
<NetworkLoggerOverlay
  networkLogger={networkLogger}
  webSocketLogger={webSocketLogger}
  enableWebSocket={true}
  draggable={true}
  enableDeviceShake={true}
  useCopyToClipboard={true}
  showRequestHeader={true}
  showResponseHeader={true}
  theme="dark"
  onThemeChange={(theme) => console.log('Theme:', theme)}
/>
```

---

## Advanced Usage

### Configuration Options

Configure the interceptor with custom settings:

```tsx
import { networkLogger } from 'react-native-api-debugger';

useEffect(() => {
  networkLogger.configure({
    maxLogs: 50,                      // Maximum logs to store (default: 100)
    ignoredUrls: ['/health', '/ping'], // URL patterns to ignore
    ignoredDomains: ['analytics.example.com'],
    ignoredMethods: ['OPTIONS'],       // HTTP methods to ignore
    slowRequestThreshold: 2000,        // Mark requests slower than 2s
  });
  
  networkLogger.setupInterceptor();
}, []);
```

### NetworkLogger Methods

```tsx
import { networkLogger } from 'react-native-api-debugger';

// Initialize interception
networkLogger.setupInterceptor();

// Get all logs
const logs = networkLogger.getLogs();

// Get log count
const count = networkLogger.getLogCount();

// Clear all logs
networkLogger.clearLogs();

// Delete a specific log
networkLogger.deleteLog(logId);

// Enable/disable logging
networkLogger.enable();
networkLogger.disable();

// Check if enabled
const isEnabled = networkLogger.isLoggerEnabled();

// Update configuration
networkLogger.configure({ maxLogs: 200 });

// Get current configuration
const config = networkLogger.getConfig();
```

### Subscribe to Log Changes

```tsx
useEffect(() => {
  const unsubscribeHttp = networkLogger.subscribe((logs) => {
    console.log('HTTP logs updated:', logs.length);
  });
  
  const unsubscribeWs = webSocketLogger.subscribe((logs) => {
    console.log('WebSocket logs updated:', logs.length);
  });
  
  return () => {
    unsubscribeHttp();
    unsubscribeWs();
  };
}, []);
```

### Export Utilities

```tsx
import { exportToHAR, exportToPostman, exportLogs } from 'react-native-api-debugger';

const logs = networkLogger.getLogs();

// Export to HAR format (for browser DevTools)
const harContent = exportToHAR(logs);

// Export to Postman Collection
const postmanContent = exportToPostman(logs, 'My API Collection');

// Export to JSON
const jsonContent = exportLogs(logs, 'json');
```

### Request Replay

```tsx
import { replayRequest, canReplayRequest, getReplayWarnings } from 'react-native-api-debugger';

const log = networkLogger.getLogs()[0];

// Check if request can be replayed
if (canReplayRequest(log)) {
  // Get warnings (e.g., "This request may modify data")
  const warnings = getReplayWarnings(log);
  
  // Replay with optional modifications
  const result = await replayRequest(log, {
    modifyHeaders: { 'Authorization': 'Bearer new-token' },
    timeout: 5000,
  });
  
  if (result.success) {
    console.log('Response:', result.response);
  }
}
```

### Sensitive Data Detection

```tsx
import { detectSensitiveData, redactNetworkLog } from 'react-native-api-debugger';

const log = networkLogger.getLogs()[0];

// Check for sensitive data
const info = detectSensitiveData(log);
if (info.hasSensitiveHeaders) {
  console.log('Contains sensitive headers');
}

// Redact sensitive data before sharing
const redactedLog = redactNetworkLog(log, { enabled: true });
```

### cURL Generation

```tsx
import { generateCurl } from 'react-native-api-debugger';

const log = networkLogger.getLogs()[0];
const curlCommand = generateCurl(log);
// curl -X POST 'https://api.example.com/users' -H 'Content-Type: application/json' -d '{"name":"John"}'
```

### Copying the Endpoint URL

Inside a request's expanded detail you can copy just the URL - or any of its parts - without copying the whole response. The helper utilities are also exported:

```tsx
import { getBaseUrl, getEndpointPath, getQueryString, getUrlParts } from 'react-native-api-debugger';

const log = networkLogger.getLogs()[0];

getBaseUrl(log.url);      // 'https://api.example.com'
getEndpointPath(log.url); // '/v1/users'
getQueryString(log.url);  // '?page=2&limit=20'

// Or all at once:
const { baseUrl, endpointPath, query, fullUrl } = getUrlParts(log.url);
```

### Large Responses & Performance

Request and response bodies are rendered with a virtualized JSON viewer. Large arrays mount only a window of items at a time and load more as you scroll (with a "Load all" option in the list footer), so multi-megabyte payloads stay responsive without hiding any data - every item remains reachable. You can tune the behaviour:

```tsx
import { JsonViewer } from 'react-native-api-debugger';

<JsonViewer
  data={log.response?.body}
  maxInitialDepth={3}
  virtualizeThreshold={100}   // arrays longer than this are virtualized
  virtualizedHeight={360}     // height of the virtualized viewport (px)
  virtualizedBatchSize={50}   // rows rendered per batch while scrolling
/>
```

HTTP search is debounced (250ms). Bodies up to 12 KB are searched in full; larger bodies are capped for responsiveness. Change or remove the cap with `setBodySearchCharLimit`:

```tsx
import { setBodySearchCharLimit, getBodySearchCharLimit } from 'react-native-api-debugger';

setBodySearchCharLimit(Infinity); // always search complete bodies
getBodySearchCharLimit();         // current limit (default 12000)
```

### WebSocket Logger Methods

```tsx
import { webSocketLogger } from 'react-native-api-debugger';

// Initialize interception
webSocketLogger.setupInterceptor();

// Configure options
webSocketLogger.configure({
  maxConnections: 50,           // Maximum connections to store
  captureMessages: true,        // Log individual messages
  maxMessagesPerConnection: 100, // Max messages per connection
  ignoredUrls: ['*/health'],    // URL patterns to ignore
});

// Get all logs
const logs = webSocketLogger.getLogs();

// Get log count
const count = webSocketLogger.getLogCount();

// Clear all logs
webSocketLogger.clearLogs();

// Delete a specific log
webSocketLogger.deleteLog(logId);

// Close an active connection
webSocketLogger.closeConnection(logId);

// Enable/disable logging
webSocketLogger.enable();
webSocketLogger.disable();

// Get active connections count
const activeCount = webSocketLogger.getActiveConnectionsCount();

// Restore original WebSocket (remove interception)
webSocketLogger.restoreInterceptor();
```

---

## API Reference

### NetworkLoggerOverlay Props

The unified overlay component with HTTP and optional WebSocket tabs.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `networkLogger` | `NetworkLogger` | Required | HTTP logger instance |
| `webSocketLogger` | `WebSocketLogger` | - | WebSocket logger instance (required if `enableWebSocket` is true) |
| `enabled` | `boolean` | `__DEV__` | Enable/disable the overlay |
| `enableWebSocket` | `boolean` | `false` | Enable WebSocket debugging tab |
| `draggable` | `boolean` | `false` | Enable draggable button |
| `enableDeviceShake` | `boolean` | `false` | Show on device shake |
| `useCopyToClipboard` | `boolean` | `false` | Enable clipboard copy |
| `showRequestHeader` | `boolean` | `false` | Show request headers |
| `showResponseHeader` | `boolean` | `false` | Show response headers |
| `theme` | `'light' \| 'dark'` | `'dark'` | Color theme |
| `onThemeChange` | `(theme) => void` | - | Theme change callback |

### NetworkLoggerConfig

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxLogs` | `number` | `100` | Maximum logs to store |
| `ignoredUrls` | `string[]` | `[]` | URL patterns to ignore |
| `ignoredDomains` | `string[]` | `[]` | Domains to ignore |
| `ignoredMethods` | `string[]` | `[]` | HTTP methods to ignore |
| `redactHeaders` | `string[]` | `['Authorization', ...]` | Headers to redact |
| `enableRedaction` | `boolean` | `false` | Enable auto-redaction |
| `slowRequestThreshold` | `number` | `3000` | Slow request threshold (ms) |

### NetworkLog Type

```typescript
interface NetworkLog {
  id: number;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | null;
  timestamp: string;
  startTime: number;
  response?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: string;
    duration: number;
  };
  error?: string;
  duration?: number;
  isSlow?: boolean;
  bookmarked?: boolean;
}
```

### WebSocketLog Type

```typescript
interface WebSocketLog {
  id: number;
  url: string;
  state: 'connecting' | 'open' | 'closing' | 'closed';
  protocols?: string[];
  connectTime: string;
  openTime?: string;
  closeTime?: string;
  closeCode?: number;
  closeReason?: string;
  error?: string;
  handshakeDuration?: number;
  messages: WebSocketMessage[];
  messageCount: { sent: number; received: number };
  bytesReceived: number;
  bytesSent: number;
}

interface WebSocketMessage {
  id: number;
  direction: 'sent' | 'received';
  data: string;
  dataType: 'text' | 'binary';
  timestamp: string;
  size: number;
}
```

### WebSocketLoggerConfig

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxConnections` | `number` | `50` | Maximum connections to store |
| `captureMessages` | `boolean` | `true` | Log individual messages |
| `maxMessagesPerConnection` | `number` | `500` | Max messages per connection |
| `ignoredUrls` | `string[]` | `[]` | URL patterns to ignore |

---

## Production Safety

The overlay is disabled by default in production (`enabled` defaults to `__DEV__`). To explicitly control:

```tsx
<NetworkLoggerOverlay
  networkLogger={networkLogger}
  enabled={__DEV__}  // Only in development
/>
```

For staging environments:

```tsx
const showDebugger = __DEV__ || process.env.STAGING === 'true';

<NetworkLoggerOverlay
  networkLogger={networkLogger}
  enabled={showDebugger}
/>
```

---

## Troubleshooting

### Draggable button not working

Ensure your app is wrapped with `GestureHandlerRootView`:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* App content */}
    </GestureHandlerRootView>
  );
}
```

### Share sheet not appearing

The share sheet requires the main modal to close first. This is handled automatically - ensure you're using the latest version.

### Requests not being captured

Make sure `setupInterceptor()` is called before any network requests:

```tsx
useEffect(() => {
  networkLogger.setupInterceptor();
  webSocketLogger.setupInterceptor();
}, []); // Empty dependency array - runs once on mount
```

### WebSocket connections not appearing

Ensure you have:
1. Called `webSocketLogger.setupInterceptor()` before any WebSocket connections
2. Set `enableWebSocket={true}` on the NetworkLoggerOverlay
3. Passed the `webSocketLogger` prop

```tsx
<NetworkLoggerOverlay
  networkLogger={networkLogger}
  webSocketLogger={webSocketLogger}
  enableWebSocket={true}  // Required to show WebSocket tab
  draggable={true}
/>
```

### Setup error messages

The debugger will throw helpful error messages if interceptors aren't initialized:

- **HTTP**: If `networkLogger.setupInterceptor()` wasn't called before rendering
- **WebSocket**: If `enableWebSocket={true}` but `webSocketLogger.setupInterceptor()` wasn't called

These errors include code examples to help you fix the issue quickly.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make changes and run tests: `yarn test`
4. Commit: `git commit -m 'Add my feature'`
5. Push: `git push origin feature/my-feature`
6. Open a Pull Request

### Development

Requires Node 22.13+ or 24.3+ (React Native 0.88).

```bash
git clone https://github.com/cmcWebCode40/react-native-api-debugger.git
cd react-native-api-debugger
yarn install

# Run the example app (generates native projects on first run)
cd example
npx expo prebuild --clean
yarn ios       # or: yarn android
```

### Sample APIs for testing

The example app ships with ready-made requests that exercise the debugger, including a **Large Payloads** section:

| Button | Endpoint | Exercises |
|--------|----------|-----------|
| 5000 Photos | `https://jsonplaceholder.typicode.com/photos` | Virtualized JSON viewer + infinite scroll |
| 500 Comments | `https://jsonplaceholder.typicode.com/comments` | Large array rendering and search |
| Query Params | `https://jsonplaceholder.typicode.com/comments?postId=1&_limit=20` | URL copy (`BASE` / `PATH` / `QUERY`) |
| Test 404 / Test 500 | `https://jsonplaceholder.typicode.com/posts/999999`, `https://httpstat.us/500` | Error handling + status filters |
| Slow Request | `https://httpstat.us/200?sleep=3000` | Slow-request detection |

Tap the floating debugger button after making a request, expand a row, and confirm the response body scrolls smoothly without freezing.

---

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- Bug Reports: [GitHub Issues](https://github.com/cmcWebCode40/react-native-api-debugger/issues)
- Feature Requests: [GitHub Discussions](https://github.com/cmcWebCode40/react-native-api-debugger/discussions)
