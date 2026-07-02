/**
 * The Dici pufferfish mascot (same drawing as src/app/icon.svg, minus the
 * background). Used by the build-time generated apple-icon and
 * opengraph-image so the mark is identical everywhere.
 */
export default function PufferfishMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M 340 262 L 452 200 L 424 262 L 452 324 Z"
        fill="#c9a96e"
        stroke="#c9a96e"
        strokeWidth={16}
        strokeLinejoin="round"
      />
      <g fill="#c9a96e" stroke="#c9a96e" strokeWidth={10}>
        <polygon points="152,154 151,104 189,137" strokeLinejoin="round" />
        <polygon points="216,132 240,89 256,136" strokeLinejoin="round" />
        <polygon points="282,145 325,119 315,168" strokeLinejoin="round" />
        <polygon points="315,356 325,405 282,379" strokeLinejoin="round" />
        <polygon points="234,392 210,435 194,388" strokeLinejoin="round" />
        <polygon points="158,373 113,395 127,347" strokeLinejoin="round" />
      </g>
      <circle cx={225} cy={262} r={138} fill="#c9a96e" />
      <ellipse
        cx={268}
        cy={286}
        rx={34}
        ry={20}
        fill="rgba(13, 13, 15, 0.18)"
        transform="rotate(-25 268 286)"
      />
      <circle cx={160} cy={226} r={22} fill="#0d0d0f" />
      <circle cx={167} cy={218} r={7} fill="#f0ede8" />
      <circle cx={96} cy={282} r={15} fill="#0d0d0f" />
    </svg>
  );
}
