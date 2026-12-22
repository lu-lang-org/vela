# Vela

A fast, ergonomic web framework for the [Lu programming language](https://github.com/lu-lang-org/lu), built on top of Lu's Thread-per-Core `kqueue`/`epoll` HTTP/1.1, TLS 1.2/1.3, and HTTP/2 (`h2`/`h2c`) engine.

## Design

Instead of a mutable Go-style `Context`, Vela separates incoming requests (**`Req`**) from composable outgoing responses (**`Reply`**):

- **`Req`** is immutable-by-default: read `.param("id")`, `.query("page")`, `.header("authorization")`, `.body()`, and enrich downstream requests with `r.with("key", val)`.
- **`Reply`** is a pure value with fluent builders: `vela.json(200, ...)`, `vela.ok(...)`, `vela.html(...)`, `vela.err_json(...)`, `.header(k, v)`, `.with_status(code)`.
- **Middlewares** are clean functional layers: `fn(Req, Next) -> Reply`.

## Quick Start

Add Vela to your `lu.pkg`:

```lu
package "my-api" version "0.1.0"

deps {
    vela = "lu-lang-org/vela" @ "0.1.0" allow [net]
}
```

Write your server (`main.lu`):

```lu
import "vela"

fn main() -> ! {
    var app = vela.new()
    app.layer(vela.logger())
    app.layer(vela.request_id())
    app.layer(vela.cors("*"))

    app.get("/health", fn(_r: Req) -> Reply {
        return vela.json(200, "{\"status\":\"ok\"}")
    })

    var api = vela.group("/api/v1")
    api.get(mut app, "/users/:id", fn(r: Req) -> Reply {
        let id = r.param("id")
        return vela.json(200, "{\"id\":\"{id}\"}")
            .header("x-powered-by", "vela")
    })

    app.listen("127.0.0.1:8080")?
}
```

Run it:

```sh
lu run main.lu
```

## Features

- **Segment Router**: static routes, `:param` parameters, `*wildcard` catch-all, automatic `404` & `405 Method Not Allowed` (with `Allow` header).
- **Route Groups**: prefixed groups (`vela.group("/api/v1")`) with group-scoped middleware layers.
- **Built-in Middlewares**: `logger()`, `request_id()` (UUIDv7), `cors(origin)`, `jwt_auth(secret)` (HS256), `rate_limit(max_per_sec)`, and Prometheus `new_metrics()`.
- **HTTP/1.1, HTTPS/TLS & HTTP/2**: `app.listen(addr)`, `app.listen_tls(addr, cert, key)`, `app.listen_h2c(addr)`.
- **Zero-Socket Testing**: `app.dispatch(vela.test_request(...))` tests handlers and middleware chains directly in memory.

## Test & Lint

```sh
lu test .
lu lint .
lu fmt --check .
```
