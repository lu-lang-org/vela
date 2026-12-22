---
title: Routing & Groups
description: Static routes, typed parameters, wildcards, nested subgroups, and 405 handling.
---

## Route Patterns

Vela supports static segments, named `:param` parameters, and `*wildcard` catch-all routes:

```lu
app.get("/healthz", vela.healthz())
app.get("/users/:id/posts/:post_id", fn(r: Req) -> Reply {
    let uid = r.param_int("id") ?? 0
    let pid = r.param_int("post_id") ?? 0
    return vela.json(200, "{\"user\":{uid},\"post\":{pid}}")
})
app.get("/files/*filepath", fn(r: Req) -> Reply {
    return vela.ok(r.param("filepath"))
})
```

All standard HTTP verbs are supported: `get`, `post`, `put`, `patch`, `delete`, `options`, `head`, `all`, and custom `route(method, pattern, handler)`.

## Automatic 404 & 405

- Unmatched paths return `404 Not Found` (`{"error":"not found"}`), customizable via `app.not_found(handler)`.
- Paths that match a different HTTP method automatically return `405 Method Not Allowed` with an accurate `Allow: GET, POST` header.

## Nested Route Groups

Groups share a URL prefix and scoped middleware layers. Use `.subgroup(...)` to nest arbitrarily deep:

```lu
var api = vela.group("/api")
api.layer(vela.cors("*"))

var v1 = api.subgroup("/v1")
v1.layer(vela.jwt_auth(secret))
v1.get(mut app, "/me", fn(r: Req) -> Reply {
    return vela.json(200, r.get("jwt_payload"))
})
```

## Route Introspection

Print all registered routes on startup:

```lu
app.print_routes()
//   GET /healthz
//   GET /api/v1/me
```
