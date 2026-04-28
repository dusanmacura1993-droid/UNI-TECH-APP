import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background:
            "linear-gradient(135deg, rgb(15,118,110), rgb(8,47,73) 55%, rgb(120,53,15))",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 48,
            letterSpacing: 8,
            fontWeight: 700,
          }}
        >
          UNI-TECH
        </div>
        <div
          style={{
            fontSize: 170,
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          021
        </div>
      </div>
    ),
    size,
  );
}

