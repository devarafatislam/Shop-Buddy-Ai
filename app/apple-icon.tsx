import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 55%, #22d3ee 100%)",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 23h30l-3 23.5a4.5 4.5 0 0 1-4.5 4H24.5a4.5 4.5 0 0 1-4.5-4L17 23Z" />
          <path d="M25 23v-2a7 7 0 0 1 14 0v2" />
          <circle cx="27" cy="35" r="2.8" fill="#fff" stroke="none" />
          <circle cx="37" cy="35" r="2.8" fill="#fff" stroke="none" />
        </svg>
      </div>
    ),
    size,
  );
}
