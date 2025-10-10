import resourceService from "@/api/cmdb/resourceService.js";

export const downloadResource = async (config) => {
  return resourceService.downloadResource(config);
};
