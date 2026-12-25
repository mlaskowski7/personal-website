import type { BranchColor, GraphRow } from "@/lib/gitGraph";

const LANE_WIDTH = 14;
const ENTRY_NODE_Y = 28;
const FORK_HEIGHT = 40;
const MERGE_NODE_Y = 14;
const MAIN_COLOR = "rgb(var(--muted))";

const laneX = (lane: number): number => 8 + lane * LANE_WIDTH;
const colorOf = (color?: BranchColor): string => (color ? `rgb(var(--${color}))` : MAIN_COLOR);

const curve = (fromX: number, fromY: number, toX: number, toY: number): string => {
  const middle = (fromY + toY) / 2;
  return `M${fromX} ${fromY}C${fromX} ${middle} ${toX} ${middle} ${toX} ${toY}`;
};

function Line({ x, color, top, bottom }: { x: number; color: string; top?: number; bottom?: number }) {
  const span = bottom === undefined ? { top, bottom: 0 } : { top: 0, height: bottom };
  return <span className="absolute w-0.5 -translate-x-1/2" style={{ left: x, backgroundColor: color, ...span }} />;
}

export function GitGraph({ row, isLast }: { row: GraphRow; isLast: boolean }) {
  const { kind, branch, entry } = row;
  const isMerge = kind === "merge";
  const nodeY = isMerge ? MERGE_NODE_Y : ENTRY_NODE_Y;
  const curveEnd = nodeY + FORK_HEIGHT;
  const mainX = laneX(0);
  const branchX = laneX(branch?.lane ?? 0);
  const nodeX = isMerge ? mainX : branchX;
  const nodeColor = isMerge ? MAIN_COLOR : colorOf(branch?.color);
  return (
    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[4.5rem]">
      <Line x={mainX} color={MAIN_COLOR} bottom={nodeY} />
      {!isLast && <Line x={mainX} color={MAIN_COLOR} top={nodeY} />}
      {row.above.map(({ id, lane, color }) => (
        <Line key={id} x={laneX(lane)} color={colorOf(color)} bottom={nodeY} />
      ))}
      {row.below.map(({ id, lane, color }) => (
        <Line key={id} x={laneX(lane)} color={colorOf(color)} top={id === branch?.id ? curveEnd : nodeY} />
      ))}
      <svg width="72" height={curveEnd} className="absolute left-0 top-0 overflow-visible">
        {branch && (
          <path
            d={isMerge ? curve(mainX, nodeY, branchX, curveEnd) : curve(branchX, nodeY, mainX, curveEnd)}
            fill="none"
            stroke={colorOf(branch.color)}
            strokeWidth="2"
          />
        )}
        <circle
          cx={nodeX}
          cy={nodeY}
          r={isMerge ? 3.5 : 5.5}
          fill={entry.isCurrent || isMerge ? nodeColor : "rgb(var(--bg))"}
          stroke={nodeColor}
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}
