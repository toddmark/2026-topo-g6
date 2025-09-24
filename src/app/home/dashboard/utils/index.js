import { getString } from "@/utils/index";
import { hasUptimeIndicators } from "./config";

export const isTargetUptime = (args = {}) => {
  const indicatorName = getString(args.indicatorName);
  const itemName = getString(args.itemName);
  const isTargetIndic = hasUptimeIndicators.includes(indicatorName);
  const isUptime = itemName.toLowerCase() === "uptime";

  return isTargetIndic && isUptime;
};
