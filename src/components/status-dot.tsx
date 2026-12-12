import type { Character } from "@/lib/characters";

const STATUS_COLOR: Record<Character["status"], string> = {
  Alive: "bg-alive",
  Dead: "bg-dead",
  unknown: "bg-unknown",
};

export function StatusDot({ status }: { status: Character["status"] }) {
  return <span aria-hidden className={`size-2 shrink-0 rounded-full ${STATUS_COLOR[status]}`} />;
}
