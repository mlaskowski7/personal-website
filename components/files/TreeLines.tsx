import type { BranchColor, TreeRow } from "@/lib/gitTree";

const LANE_WIDTH = 18;
const NODE_Y = 24;
const CURVE_HEIGHT = 40;
const CURVE_END = NODE_Y + CURVE_HEIGHT;
const MAIN_COLOR = "rgb(var(--muted))";

const laneX = (lane: number): number => 9 + lane * LANE_WIDTH;
const colorOf = (color?: BranchColor): string => (color ? `rgb(var(--${color}))` : MAIN_COLOR);

const curve = (topX: number, bottomX: number): string => {
  const middle = NODE_Y + CURVE_HEIGHT / 2;
  return `M${topX} ${NODE_Y}C${topX} ${middle} ${bottomX} ${middle} ${bottomX} ${CURVE_END}`;
};

interface LineProps {
  lane: number;
  color?: BranchColor;
  part: "above" | "below" | "belowCurve";
  className?: string;
}

function Line({ lane, color, part, className = "" }: LineProps) {
  const span = part === "above" ? { top: 0, height: NODE_Y } : { top: part === "below" ? NODE_Y : CURVE_END, bottom: 0 };
  return (
    <span
      className={`absolute w-[3px] -translate-x-1/2 ${className}`}
      style={{ left: laneX(lane), backgroundColor: colorOf(color), ...span }}
    />
  );
}

interface TreeLinesProps {
  row: TreeRow;
  isLast: boolean;
  isActive: boolean;
  /** the entry whose details are open */
  activeEntryId?: string;
}

export function TreeLines({ row, isLast, isActive, activeEntryId }: TreeLinesProps) {
  const { kind, branch, entry, above, below } = row;
  const isMerge = kind === "merge";
  const branchX = laneX(branch?.lane ?? 0);
  const nodeColor = isMerge ? MAIN_COLOR : colorOf(branch?.color);
  const fade = (id: string) => `transition-opacity duration-150 ${activeEntryId && activeEntryId !== id ? "opacity-30" : ""}`;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-24">
      {above.map(({ id, lane, color }) => (
        <Line key={id} lane={lane} color={color} part="above" className={fade(id)} />
      ))}
      {below.map(({ id, lane, color }) => (
        <Line key={id} lane={lane} color={color} part={id === branch?.id ? "belowCurve" : "below"} className={fade(id)} />
      ))}
      <Line lane={0} part="above" />
      {!isLast && <Line lane={0} part="below" />}
      <svg width="96" height={CURVE_END} className="absolute left-0 top-0 overflow-visible">
        {branch && (
          <path
            d={isMerge ? curve(laneX(0), branchX) : curve(branchX, laneX(0))}
            fill="none"
            stroke={colorOf(branch.color)}
            strokeWidth="3"
            className={fade(branch.id)}
          />
        )}
        <circle
          cx={isMerge ? laneX(0) : branchX}
          cy={NODE_Y}
          r={isMerge ? 5 : 6.5}
          fill={isActive || isMerge || entry.isCurrent ? nodeColor : "rgb(var(--bg))"}
          stroke={nodeColor}
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
