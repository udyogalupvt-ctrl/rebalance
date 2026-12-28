import { createFileRoute } from "@tanstack/react-router";
import { lazyRoute } from "@/components/shared/lazyRoute";

export const Route = createFileRoute("/programs")({
  head: () => ({
    title: "Programs | Go Rebalance",
    meta: [
      {
        name: "description",
        content:
          "Gut Health and Metabolic Health nutrition programs from Go Rebalance, with what each one includes and its price. Not sure which to choose? Book a free discovery call.",
      },
    ],
  }),
  component: lazyRoute(() => import("@/pages/Programs")),
});
