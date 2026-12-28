import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { commanderSeats, type CommanderSeat } from "./match";

// Give the fifth player enough depth for a life total and a damage map.
const fifthSeatHeight = 0.26;

function rowHeight(count: number) {
  return count === 5 ? (1 - fifthSeatHeight) / 2 : 2 / count;
}

// Portrait coordinates. Seat IDs keep the original four-player save order.
export function layout(count: number) {
  if (count === 2) {
    return [
      { seat: 0, x: 0, y: 0.5, w: 1, h: 0.5, direction: "up" },
      { seat: 1, x: 0, y: 0, w: 1, h: 0.5, direction: "down" },
    ] as const;
  }
  const sides = Math.floor(count / 2);
  const height = rowHeight(count);
  return commanderSeats.slice(0, count).map((seat) => {
    const end = seat === 2 * sides;
    const right = seat < sides;
    return {
      seat,
      x: right ? 0.5 : 0,
      y: end ? sides * height : (seat % sides) * height,
      w: end ? 1 : 0.5,
      h: end ? 1 - sides * height : height,
      direction: end
        ? ("up" as const)
        : right
          ? ("left" as const)
          : ("right" as const),
    };
  });
}
export function hubPosition(count: number): `${number}%` {
  return count === 3 || count === 5 ? `${rowHeight(count) * 100}%` : "50%";
}
export function CommanderGrid({
  render,
  count,
  gap = 6,
}: {
  count: number;
  gap?: number;
  render: (
    seat: CommanderSeat,
    width: number,
    height: number,
    direction: "left" | "right" | "up" | "down",
    nameEdge: "left" | "right",
  ) => ReactNode;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View
      style={{ flex: 1, alignSelf: "stretch" }}
      onLayout={(e) => setSize(e.nativeEvent.layout)}
    >
      {size.width > gap &&
        size.height > gap &&
        layout(count).map((tile) => {
          const { seat, direction } = tile;
          // A side seat's local right points up on the right bank and down on the left.
          const center = tile.y + tile.h / 2;
          const nameEdge =
            (direction === "left" && center < 0.5) ||
            (direction === "right" && center > 0.5)
              ? "right"
              : "left";
          const frame = seatFrame(tile, size, gap);
          const { width, height } = frame;
          return (
            <View key={seat} style={frame}>
              {render(seat, width, height, direction, nameEdge)}
            </View>
          );
        })}
    </View>
  );
}

export function seatFrame(
  { x, y, w, h, direction }: ReturnType<typeof layout>[number],
  size: { width: number; height: number },
  gap = 6,
) {
  const W = size.width + gap,
    H = size.height + gap;
  const vertical = direction === "up" || direction === "down";
  const width = (vertical ? w * W : h * H) - gap,
    height = (vertical ? h * H : w * W) - gap;
  const rotate = vertical
    ? direction === "down"
      ? "180deg"
      : "0deg"
    : direction === "left"
      ? "-90deg"
      : "90deg";

  return {
    position: "absolute" as const,
    width,
    height,
    left: (x + w / 2) * W - (width + gap) / 2,
    top: (y + h / 2) * H - (height + gap) / 2,
    transform: [{ rotate }],
  };
}
export function damageLayout(
  width: number,
  height: number,
  end: boolean,
  count: number,
) {
  const scale = Math.max(1, Math.min(2.25, (end ? width : height * 2) / 390));
  return {
    scale,
    mapWidth: Math.min(width - 100, (end ? 62 : count >= 5 ? 96 : 84) * scale),
  };
}
