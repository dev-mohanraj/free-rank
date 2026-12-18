import { BrandMark } from "@/components/layout/BrandMark";
import { ImageResponse } from "next/og";

export const alt =
  "FreeRank — Find the best free AI. Know the real limits.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        backgroundColor: "#0B0B0F",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "160px 180px",
      }}
    >
      <BrandMark size={180} />
      {/* Wordmark + tagline stacked */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "40px",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "8px",
            fontSize: "112px",
            fontWeight: "750",
            lineHeight: 1.1,
            color: "#FAF9FA",
            letterSpacing: "-5px",
          }}
        >
          <span>Free</span>
          <span style={{ color: "#B398FF" }}>Rank</span>
        </div>
        <div
          style={{
            fontSize: "31px",
            color: "#B8B1C9",
          }}
        >
          Find the best free AI. Know the real limits.
        </div>
        <div
          style={{
            fontSize: "21px",
            color: "#B398FF",
            letterSpacing: "10px",
          }}
        >
          DISCOVER  •  COMPARE  •  RANK
        </div>
      </div>
    </div>,
    { ...size }
  );
}
