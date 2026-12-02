import { displayName } from "@/core/domain/PhoneModel";

const ALIASES: Record<string, string[]> = {
  HONOR_MAGIC8_LITE: ["HONOR 8 LITE"],
};

const normalize = (value: string) => value.toLocaleLowerCase("es").replace(/[^a-z0-9]/g, "");

export function matchesModelSearch(modelId: string, query: string): boolean {
  const search = normalize(query.trim());
  if (!search) return true;
  return [modelId, displayName(modelId), ...(ALIASES[modelId] ?? [])].some((candidate) => normalize(candidate).includes(search));
}