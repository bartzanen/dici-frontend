import { ImageResponse } from "next/og";
import PufferfishMark from "@/components/PufferfishMark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Dici — Il tuo tutor d'italiano";

// Link-preview card for social shares, rendered at build time.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0d0f",
          gap: 24,
        }}
      >
        <div style={{ display: "flex" }}>
          <PufferfishMark size={190} />
        </div>
        <div
          style={{
            fontSize: 110,
            fontWeight: 600,
            color: "#c9a96e",
            display: "flex",
          }}
        >
          Dici
        </div>
        <div
          style={{
            fontSize: 38,
            color: "#8a8782",
            display: "flex",
            textAlign: "center",
          }}
        >
          Il tuo tutor d&apos;italiano — locale e privato
        </div>
      </div>
    ),
    size,
  );
}
