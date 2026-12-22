---
title: Getting Started
description: Install Vela via lu.pkg and launch your first HTTP/2-ready API in Lu.
---

## 1. Install Lu

Install the Lu compiler if you haven't already:

```sh
# macOS & Linux
curl -fsSL https://raw.githubusercontent.com/lu-lang-org/lu/main/install.sh | sh
```

## 2. Add Vela to `lu.pkg`

```lu
package "my-api" version "0.1.0"

deps {
    vela = "lu-lang-org/vela" @ "v0.2.0" allow [net, fs.read]
}
```

Install the dependency:

```sh
lu pkg install
```

> Lu's capability system verifies `allow [net, fs.read]` at compile time so dependencies can never access capabilities you didn't grant.

## 3. Create `main.lu`

```lu
import "vela"

fn main() -> ! {
    var app = vela.new()
    app.layer(vela.recover())
    app.layer(vela.logger())
    app.layer(vela.request_id())

    app.get("/healthz", vela.healthz())
    app.get("/hello/:name", fn(r: Req) -> Reply {
        let name = r.param("name")
        return vela.json(200, "{\"hello\":\"{name}\"}")
    })

    app.print_routes()
    app.listen("127.0.0.1:8080")?
}
```

Run it:

```sh
lu run main.lu
```

## 4. Transports

| Method | Protocol |
| --- | --- |
| `app.listen("127.0.0.1:8080")` | HTTP/1.1 on Thread-per-Core sharded `kqueue`/`epoll` |
| `app.listen_tls("0.0.0.0:443", "cert.pem", "key.pem")` | HTTPS (TLS 1.2/1.3) with automatic HTTP/2 (`h2`) ALPN |
| `app.listen_h2c("127.0.0.1:8080")` | Cleartext HTTP/2 (`h2c`, RFC 9113 prior knowledge) |
