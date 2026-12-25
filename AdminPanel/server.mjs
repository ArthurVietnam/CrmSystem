import http from "node:http"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.ADMIN_PORT || 3001)
const BACKEND_URL = (process.env.ADMIN_BACKEND_URL || "http://crm-backend:8080").replace(/\/+$/, "")
const ADMIN_API_KEY = (process.env.ADMIN_API_KEY || "").trim()
const SESSION_COOKIE = "crm_admin_session"
const SESSION_TTL_MS = 12 * 60 * 60 * 1000

const indexHtml = fs.readFileSync(path.join(__dirname, "index.html"), "utf8")
const sessions = new Map()

function isConfigured() {
  return ADMIN_API_KEY.length >= 16
}

function constantTimeEquals(a, b) {
  const bufA = Buffer.from(String(a), "utf8")
  const bufB = Buffer.from(String(b), "utf8")
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function parseCookies(req) {
  const header = req.headers.cookie || ""
  const cookies = {}
  for (const part of header.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    cookies[key] = decodeURIComponent(val)
  }
  return cookies
}

function getSession(req) {
  const token = parseCookies(req)[SESSION_COOKIE]
  if (!token) return null
  const session = sessions.get(token)
  if (!session) return null
  if (Date.now() > session.expiresAt) {
    sessions.delete(token)
    return null
  }
  return { token, ...session }
}

function json(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    ...extraHeaders,
  })
  res.end(JSON.stringify(data))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ""
    req.on("data", (chunk) => {
      raw += chunk
      if (raw.length > 64 * 1024) {
        req.destroy()
        reject(new Error("Payload too large"))
      }
    })
    req.on("end", () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error("Invalid JSON"))
      }
    })
    req.on("error", reject)
  })
}

async function callBackend(method, apiPath, body, actor) {
  const url = `${BACKEND_URL}${apiPath}`
  const headers = {
    "X-Admin-Key": ADMIN_API_KEY,
    "X-Admin-Actor": actor,
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json"
  }
  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  let parsed = null
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = { message: text }
  }
  return { status: response.status, data: parsed }
}

function rejectIfCloudflare(req, res) {
  if (req.headers["cf-connecting-ip"] || req.headers["cf-ray"]) {
    json(res, 403, { error: "Admin panel is restricted to Tailscale access only." })
    return true
  }
  return false
}

const server = http.createServer(async (req, res) => {
  try {
    if (rejectIfCloudflare(req, res)) return

    const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`)
    const pathname = urlObj.pathname

    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none';",
      })
      res.end(indexHtml)
      return
    }

    if (req.method === "GET" && pathname === "/health") {
      return json(res, 200, { ok: true, configured: isConfigured() })
    }

    if (req.method === "GET" && pathname === "/api/session") {
      const session = getSession(req)
      return json(res, 200, {
        configured: isConfigured(),
        authenticated: Boolean(session),
      })
    }

    if (req.method === "POST" && pathname === "/api/login") {
      if (!isConfigured()) {
        return json(res, 503, { error: "ADMIN_API_KEY is not configured (minimum 16 characters)." })
      }
      const body = await readBody(req)
      const provided = typeof body.key === "string" ? body.key.trim() : ""
      if (!constantTimeEquals(provided, ADMIN_API_KEY)) {
        return json(res, 401, { error: "Invalid admin key." })
      }
      const token = crypto.randomBytes(32).toString("hex")
      sessions.set(token, {
        actor: req.socket.remoteAddress || "tailscale-admin",
        expiresAt: Date.now() + SESSION_TTL_MS,
      })
      return json(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(
            SESSION_TTL_MS / 1000,
          )}`,
        },
      )
    }

    if (req.method === "POST" && pathname === "/api/logout") {
      const session = getSession(req)
      if (session) sessions.delete(session.token)
      return json(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`,
        },
      )
    }

    // All endpoints below require an authenticated admin session.
    const session = getSession(req)
    if (!session) {
      return json(res, 401, { error: "Unauthorized" })
    }

    if (req.method === "GET" && pathname === "/api/companies") {
      const result = await callBackend("GET", "/api/admin/companies", undefined, session.actor)
      return json(res, result.status, result.data ?? [])
    }

    if (req.method === "GET" && pathname === "/api/tickets") {
      const status = urlObj.searchParams.get("status")
      const query = status ? `?status=${encodeURIComponent(status)}` : ""
      const result = await callBackend("GET", `/api/admin/tickets${query}`, undefined, session.actor)
      return json(res, result.status, result.data ?? [])
    }

    const ticketStatusMatch = pathname.match(/^\/api\/tickets\/([0-9a-fA-F-]+)\/status$/)
    if (req.method === "POST" && ticketStatusMatch) {
      const body = await readBody(req)
      const status = typeof body.status === "string" ? body.status.trim().toLowerCase() : ""
      if (!["pending", "approved", "rejected"].includes(status)) {
        return json(res, 400, { error: "Status must be pending, approved, or rejected." })
      }
      const note = typeof body.note === "string" ? body.note.slice(0, 500) : undefined
      const result = await callBackend(
        "POST",
        `/api/admin/tickets/${ticketStatusMatch[1]}/status`,
        { Status: status, Note: note },
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    if (req.method === "GET" && pathname === "/api/audit") {
      const limit = Number(urlObj.searchParams.get("limit") || 100)
      const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 500) : 100
      const result = await callBackend("GET", `/api/admin/audit?limit=${safeLimit}`, undefined, session.actor)
      return json(res, result.status, result.data ?? [])
    }

    const extendMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)\/extend$/)
    if (req.method === "POST" && extendMatch) {
      const body = await readBody(req)
      const days = Number(body.days)
      if (!Number.isInteger(days) || days < 1 || days > 3650) {
        return json(res, 400, { error: "Days must be an integer between 1 and 3650." })
      }
      const result = await callBackend(
        "POST",
        `/api/admin/companies/${extendMatch[1]}/extend`,
        { Days: days },
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    const planMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)\/plan$/)
    if (req.method === "POST" && planMatch) {
      const body = await readBody(req)
      const subscribe = Number(body.subscribe)
      if (![0, 1, 2].includes(subscribe)) {
        return json(res, 400, { error: "Plan must be 0 (Free), 1 (Basic), or 2 (Pro)." })
      }
      const result = await callBackend(
        "POST",
        `/api/admin/companies/${planMatch[1]}/plan`,
        { Subscribe: subscribe },
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    const restrictMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)\/restrict$/)
    if (req.method === "POST" && restrictMatch) {
      const result = await callBackend(
        "POST",
        `/api/admin/companies/${restrictMatch[1]}/restrict`,
        undefined,
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    const blockMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)\/block$/)
    if (req.method === "POST" && blockMatch) {
      const body = await readBody(req).catch(() => ({}))
      const reason = typeof body.reason === "string" ? body.reason.slice(0, 500) : undefined
      const result = await callBackend(
        "POST",
        `/api/admin/companies/${blockMatch[1]}/block`,
        reason ? { Reason: reason } : {},
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    const unblockMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)\/unblock$/)
    if (req.method === "POST" && unblockMatch) {
      const result = await callBackend(
        "POST",
        `/api/admin/companies/${unblockMatch[1]}/unblock`,
        undefined,
        session.actor,
      )
      return json(res, result.status, result.data ?? {})
    }

    const deleteMatch = pathname.match(/^\/api\/companies\/([0-9a-fA-F-]+)$/)
    if (req.method === "DELETE" && deleteMatch) {
      const result = await callBackend("DELETE", `/api/admin/companies/${deleteMatch[1]}`, undefined, session.actor)
      return json(res, result.status, result.data ?? { ok: true })
    }

    return json(res, 404, { error: "Not found" })
  } catch (err) {
    console.error("[admin-panel] error:", err)
    return json(res, 500, { error: "Internal server error" })
  }
})

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[admin-panel] listening on port ${PORT} (backend: ${BACKEND_URL}, configured: ${isConfigured()})`)
})
