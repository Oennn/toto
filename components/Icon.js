import Svg, { Path } from "react-native-svg";

const paths = {
  home: "M3 4h7v7H3z M14 4h7v4h-7z M3 15h7v5H3z M14 12h7v8h-7z",
  list: "M3 6l1.5 1.5L7 4.5 M10 6h11 M3 12l1.5 1.5L7 10.5 M10 12h11 M3 18l1.5 1.5L7 16.5 M10 18h11",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0",
  add: "M12 5v14 M5 12h14",
  edit: "M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4",
  trash: "M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7",
  check: "M4 12l5 5L20 6",
  next: "M9 5l7 7-7 7",
  back: "M15 5l-7 7 7 7",
  reload: "M20 5v6h-6 M20 11a8 8 0 1 0-1.6 6",
  close: "M5 5l14 14 M5 19L19 5",
  moon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z",
  folder: "M3 5h7l2 3h9v12H3z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3",
};
export default function Icon({ name, color, size = 21 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
