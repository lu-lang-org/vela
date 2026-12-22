---
title: Static Files & Testing
description: Serving static directories safely and writing zero-socket unit tests.
---

## Static File Serving

Mount any local directory with automatic MIME detection, weak ETags (`304 Not Modified`), `index.html` resolution, and strict path-traversal rejection (`..`, backslashes, NUL bytes):

```lu
app.static_dir("/assets", "./public")
```

## Zero-Socket Unit Testing

Test your entire router, parameter extraction, and middleware stack directly in memory with `app.dispatch(...)`:

```lu
test fn health_check() {
    var app = vela.new()
    app.layer(vela.request_id())
    app.get("/healthz", vela.healthz())

    let rep = app.dispatch(vela.test_request("GET", "/healthz", "", {}))
    assert_eq(rep.status, 200)
    assert_eq((rep.headers.get("x-request-id") ?? "").len(), 36)
}
```

Run with Lu's built-in leak detector:

```sh
LU_LEAKS=1 lu test .
```
