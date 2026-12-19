import { ImageResponse } from "next/og"

export const alt = "DniestrCRM — Clients, Bookings & Orders for Moldova & Pridnestrovie"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 20% 0%, rgba(16,185,129,0.28), transparent 45%), radial-gradient(circle at 85% 100%, rgba(99,102,241,0.25), transparent 45%), #09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "linear-gradient(135deg, #10b981, #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            D
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>DniestrCRM</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 980 }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Clients, Bookings & Orders — Instead of Notebooks & Excel
          </div>
          <div style={{ fontSize: 28, color: "#a1a1aa", lineHeight: 1.35 }}>
            Moldova & Pridnestrovie · RU / RO / EN · 14 Days Free Trial
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24 }}>
          <div style={{ color: "#34d399", fontWeight: 600 }}>gera.gde.dom@list.ru</div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              border: "1px solid rgba(52,211,153,0.45)",
              background: "rgba(16,185,129,0.14)",
              color: "#6ee7b7",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            14 Days Free
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
