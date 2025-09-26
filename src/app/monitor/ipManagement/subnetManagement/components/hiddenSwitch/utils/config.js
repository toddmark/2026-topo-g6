import { addIdToArrayItem } from "@/utils/index";
import {
  ALL,
  HIDDEN,
  SHOW_SUBNET_NAME,
  HIDE_SUBNET_NAME,
  PART_SWITCH,
  DISPLAY_NAME,
} from "./constant";

export const getDisplayNameOpts = (args = {}) => {
  const { value, isDisplayName } = args;
  const options = [];

  if (value === ALL) {
    options.push({
      label: "显示部分子网",
      value: ALL,
      type: PART_SWITCH,
    });
  } else {
    options.push({
      label: "显示全部子网",
      value: HIDDEN,
      type: PART_SWITCH,
    });
  }

  if (isDisplayName === SHOW_SUBNET_NAME) {
    options.push({
      label: "隐藏子网名称",
      value: SHOW_SUBNET_NAME,
      type: DISPLAY_NAME,
    });
  } else {
    options.push({
      label: "显示子网名称",
      value: HIDE_SUBNET_NAME,
      type: DISPLAY_NAME,
    });
  }

  return addIdToArrayItem(options);
};
