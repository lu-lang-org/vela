---
title: Middlewares
description: Functional onion middleware pipeline and built-in production layers.
---

## Writing a Custom Middleware

Every middleware in Vela has the signature `fn(Req, own Next) -> Reply`:

```lu
fn timing_header() -> Middleware {
    return fn(r: Req, next: own Next) -> Reply {
        let rep = next(r)
        return rep.header("x-handled-by", "vela")
    }
}

app.layer(timing_header())
```

## Built-in Middleware Catalog

| Middleware | Behavior |
| --- | --- |
| `vela.recover()` | Isolates downstream panics in a Lu task and returns `500` JSON |
| `vela.logger()` | Logs method, path, status, and latency in milliseconds |
| `vela.security_headers()` | Adds `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-XSS-Protection: 0` |
| `vela.request_id()` | Generates/propagates RFC 9562 UUIDv7 `x-request-id` and `r.get("request_id")` |
| `vela.cors(origin)` | Adds CORS headers and handles `OPTIONS` preflight with `204` |
| `vela.body_limit(bytes)` | Rejects oversized request bodies with `413 Payload Too Large` |
| `vela.etag()` | Computes weak ETags on `200 GET` and returns `304 Not Modified` on match |
| `vela.cache_control(dir)` | Sets `Cache-Control` on `2xx` responses |
| `vela.basic_auth(u, p)` | RFC 7617 Basic Auth with constant-time comparison (`r.get("basic_user")`) |
| `vela.jwt_auth(secret)` | HS256 JWT Bearer verification (`r.get("jwt_payload")`) |
| `vela.rate_limit(rps)` | Thread-safe `Mutex` fixed-window limiter returning `429` + `Retry-After` |
| `vela.new_metrics()` | Prometheus `Counter` + `Histogram` middleware + `/metrics` handler |
| `vela.healthz()` / `vela.readyz()` | Ready-to-mount Kubernetes liveness & readiness probe handlers |
