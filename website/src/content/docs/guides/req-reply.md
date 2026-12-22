---
title: Req & Reply
description: Immutable request extractors, cookies, forms, streaming, SSE, and WebSockets.
---

## Reading the Request (`Req`)

| Method | Returns | Description |
| --- | --- | --- |
| `r.method()` / `r.path()` / `r.body()` | `str` | HTTP method, path, raw body |
| `r.param("id")` / `r.param_int("id")` | `str` / `?int` | Matched URL parameter |
| `r.query("q")` / `r.query_or("q", "def")` | `str` | Query parameter |
| `r.query_int("page")` / `r.query_bool("debug")` | `?int` / `bool` | Typed query parameter |
| `r.header("authorization")` | `str` | Lowercase header lookup |
| `r.bearer_token()` | `?str` | Token from `Authorization: Bearer ...` |
| `r.client_ip()` | `str` | Best-effort IP from `x-forwarded-for` / `x-real-ip` |
| `r.is_json()` / `r.accepts("text/html")` | `bool` | Content negotiation helpers |
| `r.cookie("sid")` / `r.cookies()` | `str` / `map[str]str` | Parsed `Cookie` header |
| `r.form()` | `map[str]str` | Decoded `application/x-www-form-urlencoded` body |
| `r.get("key")` / `r.with("key", val)` | `str` / `Req` | Middleware-scoped immutable request values |

## Building Responses (`Reply`)

```lu
// JSON + custom header + RFC 6265 cookie
let c = vela.cookie("sid", "abc123").with_max_age(3600).with_secure(true)
return vela.json(200, "{\"ok\":true}")
    .header("x-powered-by", "vela")
    .set_cookie(c)
```

### Downloads, SSE, Chunked Streaming & WebSockets

- **File download**: `vela.download("report.csv", "text/csv", csv_data)`
- **Server-Sent Events**: `vela.sse(events_chan)`
- **Chunked / HTTP/2 streaming**: `vela.stream(200, "text/plain", chunks_chan)`
- **WebSockets (text & binary)**: `vela.ws(r, fn(ws: WebSocket) { ... })`
- **Clear cookie**: `vela.no_content().clear_cookie("sid")`
