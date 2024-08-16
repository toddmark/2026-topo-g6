import { root } from "../store/index";

export const findResource = ({ uuid, resourceId }) =>
  root[uuid].resourceList.find((item) => resourceId === item.resourceId);
