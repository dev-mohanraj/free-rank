import { ImageResponse } from "next/og";

export const alt = "FreeRank app icon";
export const size = {
  width: 180,
  height: 180,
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
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "96px",
          height: "96px",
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
            height: "64px",
            borderRight: "13px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "92px",
            height: "13px",
            borderBottom: "13px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "27px",
            left: 0,
            width: "62px",
            height: "13px",
            borderBottom: "13px solid #72F2C0",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "70px",
            left: "38px",
            display: "flex",
            flexDirection: "row",
            gap: "10px",
          }}
        >
          <div
            style={{
              width: "7px",
              height: "12px",
              borderBottom: "13px solid #72F2C0",
            }}
          />
          <div
            style={{
              width: "7px",
              height: "8px",
              borderBottom: "13px solid #72F2C0",
            }}
          />
          <div
            style={{
              width: "7px",
              height: "4px",
              borderBottom: "13px solid #72F2C0",
            }}
          />
        </div>
      </div>
    </div>,
    { ...size }
  );
}
