import { createFileRoute } from "@tanstack/react-router";
import { BoardStage } from "@/components/board/BoardStage";

export const Route = createFileRoute("/board")({
  component: Board,
});

export function Board() {
  return <BoardStage />;
}
