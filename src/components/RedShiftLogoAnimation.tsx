import type { CSSProperties, HTMLAttributes } from "react";
import { asset } from "../lib/asset";

export interface RedShiftLogoAnimationProps extends HTMLAttributes<HTMLDivElement> {
  /** Embed animated SVG (default) or static logo */
  animated?: boolean;
  showBackground?: boolean;
}

const STAGE = "#191919";

export function RedShiftLogoAnimation({
  animated = true,
  showBackground = true,
  className = "",
  style,
  ...props
}: RedShiftLogoAnimationProps) {
  const src = animated
    ? "/brand-assets/red-shift-racing/red-shift-logo-animated.svg"
    : "/brand-assets/red-shift-racing/red-shift-logo.svg";

  const rootStyle: CSSProperties = {
    ...style,
    ...(showBackground ? { backgroundColor: STAGE } : undefined),
    ["--rsr-loop" as string]: `${durationSec}s`,
  };

  return (
    <div className={`rsr-logo-stage ${className}`.trim()} style={rootStyle} {...props}>
      <img
        className="rsr-logo-stage__mark"
        src={asset(src)}
        alt="Red Shift Racing"
        width={1920}
        height={1080}
        decoding="async"
      />
      {animated ? (
        <style>{`
          .rsr-logo-stage__mark {
            width: min(100%, 960px);
            height: auto;
            display: block;
          }
          @media (prefers-reduced-motion: reduce) {
            .rsr-logo-stage__mark { visibility: visible; }
          }
        `}</style>
      ) : (
        <style>{`
          .rsr-logo-stage__mark {
            width: min(100%, 960px);
            height: auto;
            display: block;
          }
        `}</style>
      )}
    </div>
  );
}