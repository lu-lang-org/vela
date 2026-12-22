<div align="center">
  <img src="assets/logo.svg" alt="Vela web framework logo" width="112" height="112" />
  <h1>Vela</h1>
  <p><strong>A fast, ergonomic web framework for the <a href="https://github.com/lu-lang-org/lu">Lu programming language</a>.</strong></p>
  <p>
    Immutable <code>Req</code> &middot; Composable <code>Reply</code> &middot; Functional onion middlewares &middot;
    HTTP/1.1, TLS 1.2/1.3 &amp; HTTP/2 &middot; Zero-socket testing
  </p>
  <p>
    <a href="https://lu-lang-org.github.io/vela/"><strong>Read the Docs</strong></a> &middot;
    <a href="https://lu-lang-org.github.io/vela/guides/getting-started/">Getting Started</a> &middot;
    <a href="https://lu-lang-org.github.io/vela/guides/middleware/">Middlewares</a> &middot;
    <a href="https://github.com/lu-lang-org/lu">Lu Language</a>
  </p>
</div>

---

## Why Vela?

Instead of a mutable Go-style `Context` bag, Vela embraces Lu's ownership and value semantics by cleanly separating **incoming requests (`Req`)** from **composable outgoing responses (`Reply`)**:

- **`Req` (immutable by default)** — read `.param("id")`, `.param_int("id")`, `.query("page")`, `.query_int("page")`, `.query_bool("debug")`, `.header("authorization")`, `.bearer_token()`, `.cookie("sid")`, `.form()`, `.client_ip()`, `.body()`, and pass enriched values downstream with `r.with("key", val)`.
- **`Reply` (pure fluent value)** — build responses with `vela.ok(...)`, `vela.json(200, ...)`, `vela.html(...)`, `vela.no_content()`, `vela.redirect(...)`, `vela.download(...)`, `vela.err_json(...)`, `vela.sse(...)`, `vela.stream(...)`, `vela.ws(...)`, and chain `.header(k, v)`, `.set_cookie(c)`, `.clear_cookie(name)`, `.with_status(code)`.
- **Functional Onion Middlewares** — every layer is simply `fn(Req, own Next) -> Reply`.
- **Capability-Safe by Construction** — Lu enforces exact `allow [net, fs.read]` grants in `lu.pkg` at compile time.

## Install

Add Vela to your project's `lu.pkg`:

```lu
package "my-api" version "0.1.0"

deps {
    vela = "lu-lang-org/vela" @ "v0.2.0" allow [net, fs.read]
}
```

Then install dependencies:

```sh
lu pkg install
```

> Don't have `lu` installed yet? See the [Lu Installation Guide](https://lu-lang-org.github.io/lu/guides/installation/).

## Quick Start

```lu
import "vela"

fn main() -> ! {
    var app = vela.new()
    let m = vela.new_metrics()

    app.layer(vela.recover())
    app.layer(vela.logger())
    app.layer(vela.security_headers())
    app.layer(vela.request_id())
    app.layer(vela.cors("*"))
    app.layer(vela.body_limit(1048576))
    app.layer(vela.etag())
    app.layer(m.middleware())

    app.get("/healthz", vela.healthz())
    app.get("/readyz", vela.readyz())
    app.get("/metrics", m.handler())
    app.static_dir("/assets", "./public")

    var api = vela.group("/api")
    var v1 = api.subgroup("/v1")
    v1.layer(vela.rate_limit(100))
    v1.get(mut app, "/users/:id", fn(r: Req) -> Reply {
        let id = r.param_int("id") ?? 0
        return vela.json(200, "{\"id\":{id}}")
            .header("x-powered-by", "vela")
    })

    app.print_routes()
    app.listen("127.0.0.1:8080")?
}
```

Run it:

```sh
lu run main.lu
```

## Feature Matrix

| Area | Features |
| --- | --- |
| **Routing** | Static paths, `:param` & `param_int`, `*wildcard` catch-all, nested `group()` / `subgroup()`, `routes_list()` / `print_routes()`, automatic `404` & `405` (`Allow` header) |
| **Request (`Req`)** | `param_int`, `query_int`, `query_bool`, `form()` (`application/x-www-form-urlencoded`), `cookie()` / `cookies()`, `bearer_token()`, `client_ip()`, `is_json()`, `accepts()`, immutable `r.with(k, v)` |
| **Response (`Reply`)** | `ok`, `text`, `json`, `html`, `no_content`, `redirect`, `download` (`Content-Disposition`), `err_json`, RFC 6265 `cookie()` / `set_cookie()` / `clear_cookie()`, `sse()`, `stream()`, `ws()` |
| **Built-in Middlewares** | `recover()` (task-isolated panic recovery), `logger()`, `security_headers()` (Helmet), `request_id()` (UUIDv7), `cors()`, `body_limit()` (`413`), `etag()` (`304`), `cache_control()`, `basic_auth()` (constant-time), `jwt_auth()` (HS256), `rate_limit()` (`429`), `new_metrics()` (Prometheus), `healthz()` / `readyz()` |
| **Static Files** | `app.static_dir(prefix, root)` with MIME detection, ETag + `304 Not Modified`, `index.html`, and strict path-traversal rejection |
| **Transports** | HTTP/1.1 sharded `kqueue`/`epoll` (`listen`), TLS 1.2/1.3 + HTTP/2 ALPN (`listen_tls`), HTTP/2 cleartext (`listen_h2c`) |
| **Testing** | Zero-socket in-memory `app.dispatch(vela.test_request(...))` & `test_request_query(...)` |

## Testing & Development

```sh
LU_LEAKS=1 lu test .
lu lint .
lu fmt --check .
```

Run the documentation site locally:

```sh
cd website && npm install && npm run dev
```

## License

MIT
