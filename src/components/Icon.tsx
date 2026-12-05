import type { IconName } from "@/lib/catalog";

// One family of 24px line icons, 1.5px stroke, round joins. Drawn for this store.
const PATHS: Record<IconName | "search" | "bag" | "close" | "plus" | "minus" | "truck" | "cash" | "check" | "chat" | "instagram" | "arrow" | "zoom" | "card", string> = {
  battery: "M4 8h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Zm17 3v2M6 11v2m3-2v2",
  bluetooth: "m7 7 10 10-5 4V3l5 4L7 17",
  noise: "M3 12h2m2-4v8m4-11v14m4-11v8m4-5h2",
  driver: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z",
  ports: "M4 6h16v12H4zM7.5 10h3v4h-3zm6 0h3v4h-3z",
  cable: "M8 3v4m4-4v4M6 7h8v4a4 4 0 0 1-8 0V7Zm4 8v2a4 4 0 0 0 8 0V5",
  screen: "M3 5h18v12H3zM8 21h8m-4-4v4",
  magnet: "M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4H6Zm0 4h4m4 0h4",
  snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5m0 15L12 17l-2.5 2.5",
  fan: "M12 12c0-4 1-8 4-8s3 4-4 8Zm0 0c4 0 8 1 8 4s-4 3-8-4Zm0 0c0 4-1 8-4 8s-3-4 4-8Zm0 0c-4 0-8-1-8-4s4-3 8 4Z",
  pen: "m15 4 5 5L9 20H4v-5L15 4Zm-3 3 5 5",
  palm: "M8 13V6a1.5 1.5 0 0 1 3 0v5m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6c0 5-3 8-6.5 8S5 18 4 15l-1-3a1.5 1.5 0 0 1 2.7-1.2L8 13",
  water: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  modes: "M4 7h10m4 0h2M4 12h4m4 0h8M4 17h12m4 0h0M16 5v4M10 10v4m8 1v4",
  rotate: "M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4",
  shield: "M12 3 5 6v5c0 5 3 8.5 7 10 4-1.5 7-5 7-10V6l-7-3Zm-3 9 2 2 4-4",
  watch: "M8 7h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm1 0 1-4h4l1 4M9 17l1 4h4l1-4m-3-7v3l2 1",
  drop: "M12 4c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9Zm-2 9.5a2 2 0 0 0 2 2",
  gift: "M4 10h16v10H4zM3 7h18v3H3zm9 0v13m0-13c-1.5-3-5-3-5-1s5 1 5 1Zm0 0c1.5-3 5-3 5-1s-5 1-5 1Z",
  gamepad: "M7 8h10a4 4 0 0 1 4 4l.5 4a2 2 0 0 1-3.6 1.4L16 15H8l-1.9 2.4A2 2 0 0 1 2.5 16L3 12a4 4 0 0 1 4-4Zm0 3.5v3M5.5 13h3M16 12h.01M18 14h.01",
  usb: "M12 3v15m0 0a2 2 0 1 0 0 3 2 2 0 0 0 0-3ZM9 6l3-3 3 3M8 10v2l4 3m4-6v3l-4 3M7 9h2m6-1h2v2h-2z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4",
  bag: "M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  truck: "M3 6h11v10H3zm11 4h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  cash: "M3 7h18v10H3zm9 2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM6 10v.01M18 14v.01",
  check: "m5 12.5 4.5 4.5L19 7",
  chat: "M4 5h16v11H9l-5 4V5Zm4 5h.01M12 10h.01M16 10h.01",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5v.01",
  arrow: "M19 12H5m6-6-6 6 6 6",
  zoom: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4M11 8v6M8 11h6",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
};
export type AnyIcon = keyof typeof PATHS;

export function Icon({ name, size = 22, className }: { name: AnyIcon; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
