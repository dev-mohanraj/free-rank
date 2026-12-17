import { createHash } from "node:crypto";
import models from "@/data/reviewed-models.json";
import { manifest } from "./review";
import { plans, pricingSnapshot } from "./pricing";

function identity(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export async function candidates() {
  const pricing = await pricingSnapshot();
  const tools = plans.items.map((plan, i) => {
    const check = pricing[i];
    return {
      name: plan.name, identity: identity([plan, check?.status, check?.excerpt]),
      kind: "Tool", source: plan.source, details: plan.detail, status: check?.status ?? "Check pricing manually",
      eligible: plan.access !== "Needs verification" && check?.status === "Matches baseline",
    };
  });
  return [...tools, ...manifest.parse(models).map(model => ({
    name: model.name, identity: identity(model), kind: "Model", source: "https://huggingface.co/" + model.hubId,
    details: model.route, status: model.license, eligible: true,
  }))];
}
