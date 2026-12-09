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
        backgroundColor: "#101B1A",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "160px 180px",
      }}
    >
      {/* FreeRank mark: ascending rank bars */}
      <div
        style={{
          width: "200px",
          height: "200px",
          position: "relative",
          display: "flex",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "26px",
            height: "140px",
            borderRight: "26px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "184px",
            height: "26px",
            borderBottom: "26px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "54px",
            left: 0,
            width: "124px",
            height: "26px",
            borderBottom: "26px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "140px",
            left: "76px",
            display: "flex",
            flexDirection: "row",
            gap: "20px",
          }}
        >
          <div
            style={{
              width: "14px",
              height: "24px",
              borderBottom: "26px solid #72F2C0",
            }}
          />
          <div
            style={{
              width: "14px",
              height: "16px",
              borderBottom: "26px solid #72F2C0",
            }}
          />
          <div
            style={{
              width: "14px",
              height: "8px",
              borderBottom: "26px solid #72F2C0",
            }}
          />
        </div>
      </div>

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
            color: "#F7FAF9",
            letterSpacing: "-5px",
          }}
        >
          <span>Free</span>
          <span style={{ color: "#19C98A" }}>Rank</span>
        </div>
        <div
          style={{
            fontSize: "31px",
            color: "#C0CCC7",
          }}
        >
          Find the best free AI. Know the real limits.
        </div>
        <div
          style={{
            fontSize: "21px",
            color: "#72F2C0",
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
