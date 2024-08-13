import { state } from "../store/index";

export const findResource = (resourceId) =>
  state.resourceList.find((item) => resourceId === item.resourceId);
