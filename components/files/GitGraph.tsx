import { BRANCHES, type Branch, type HistoryRow } from "@/lib/history";

const BRANCH_COLORS: Record<Branch, string> = {
  studies: "rgb(var(--orange))",
  work: "rgb(var(--blue))",
  "startup-founders-stars": "rgb(var(--purple))",
  "eloelo.ai": "rgb(var(--green))",
};

const LANE = 16;
const NODE_Y = 28;
const FORK_HEIGHT = 40;

const laneX = (branch: Branch): number => 10 + BRANCHES.indexOf(branch) * LANE;

export const BRANCH_TEXT: Record<Branch, string> = {
  studies: "text-orange",
  work: "text-blue",
  "startup-founders-stars": "text-purple",
  "eloelo.ai": "text-green",
};

export function GitGraph({ row }: { row: HistoryRow }) {
  const x = laneX(row.branch);
  const trunkX = laneX("studies");
  const isFork = row.startsBranch && row.branch !== "studies";
  return (
    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[4.5rem]">
      {row.above.map((branch) => (
        <span
          key={branch}
          className="absolute top-0 w-0.5 -translate-x-1/2"
          style={{ left: laneX(branch), height: NODE_Y, backgroundColor: BRANCH_COLORS[branch] }}
        />
      ))}
      {row.below.map((branch) => (
        <span
          key={branch}
          className="absolute bottom-0 w-0.5 -translate-x-1/2"
          style={{ left: laneX(branch), top: NODE_Y, backgroundColor: BRANCH_COLORS[branch] }}
        />
      ))}
      <svg width="72" height={NODE_Y + FORK_HEIGHT + 2} className="absolute left-0 top-0 overflow-visible">
        {isFork && (
          <path
            d={`M${x} ${NODE_Y}C${x} ${NODE_Y + FORK_HEIGHT * 0.7} ${trunkX} ${NODE_Y + FORK_HEIGHT * 0.3} ${trunkX} ${NODE_Y + FORK_HEIGHT}`}
            fill="none"
            stroke={BRANCH_COLORS[row.branch]}
            strokeWidth="2"
          />
        )}
        <circle
          cx={x}
          cy={NODE_Y}
          r="5.5"
          fill={row.isCurrent ? BRANCH_COLORS[row.branch] : "rgb(var(--bg))"}
          stroke={BRANCH_COLORS[row.branch]}
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}
