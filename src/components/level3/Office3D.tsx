import { useEffect, useRef, useState, type MutableRefObject } from "react";
import type { RoleId } from "@/lib/level3/content";
import type { Snapshot } from "@/lib/level3/sim";
import { OfficeCanvas, type Mover, type OtherPlayer } from "./OfficeCanvas";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** 3D isometric office. Falls back to the pixel-art map when 3D isn't available. */
export function Office3D(props: {
  snapRef: MutableRefObject<Snapshot | null>;
  meRef: MutableRefObject<Mover>;
  myName: string;
  myRole: RoleId;
  othersRef: MutableRefObject<Map<string, OtherPlayer>>;
  highlightRef: MutableRefObject<{ x: number; y: number } | null>;
  onFrame: (dt: number) => void;
  zoomOut: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"loading" | "3d" | "2d">("loading");
  const frameRef = useRef(props.onFrame);
  frameRef.current = props.onFrame;
  const propsRef = useRef({ myName: props.myName, myRole: props.myRole, zoomOut: props.zoomOut });
  propsRef.current = { myName: props.myName, myRole: props.myRole, zoomOut: props.zoomOut };

  useEffect(() => {
    if (!hasWebGL()) {
      setMode("2d");
      return;
    }
    let stop: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      try {
        const [THREE, utils, { startOffice3D }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/utils/BufferGeometryUtils.js"),
          import("./office3d"),
        ]);
        if (cancelled || !hostRef.current) return;
        stop = startOffice3D(hostRef.current, THREE, utils.mergeGeometries, {
          snapRef: props.snapRef,
          meRef: props.meRef,
          othersRef: props.othersRef,
          highlightRef: props.highlightRef,
          frameRef,
          propsRef,
        });
        setMode("3d");
      } catch (err) {
        console.warn("3D office unavailable, using the 2D map", err);
        if (!cancelled) setMode("2d");
      }
    })();
    return () => {
      cancelled = true;
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (mode === "2d") {
    return (
      <OfficeCanvas
        snapRef={props.snapRef}
        meRef={props.meRef}
        myName={props.myName}
        myRole={props.myRole}
        othersRef={props.othersRef}
        highlightRef={props.highlightRef}
        onFrame={props.onFrame}
      />
    );
  }
  return (
    <div
      ref={hostRef}
      className="relative w-full overflow-hidden rounded-xl border-4 border-[#2b2f3a] bg-[#e9eef4] shadow-sticker"
      style={{ height: "min(70vh, 720px)", minHeight: 360, touchAction: "none" }}
      aria-label="3D office. Use arrow keys or WASD to move, or tap the floor where you want to walk."
    >
      {mode === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center font-label text-label-sm uppercase text-[#3a4152]">
          Unlocking the office doors…
        </div>
      )}
    </div>
  );
}
