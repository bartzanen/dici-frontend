import { ImageResponse } from "next/og";
import PufferfishMark from "@/components/PufferfishMark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Apple touch icons can't be SVG, so render the mark to PNG at build time.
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
          background: "#0d0d0f",
        }}
      >
        <PufferfishMark size={150} />
      </div>
    ),
    size,
  );
}
