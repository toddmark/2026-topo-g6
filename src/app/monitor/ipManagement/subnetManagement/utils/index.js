import { IS_SUBNET_DISPLAY_NAME } from "./constant";

export const getIsSubnetDisplayName = () => {
  return (
    window.localStorage.getItem(IS_SUBNET_DISPLAY_NAME) === "true" || false
  );
};

export const setSubnetIsDisplayName = (value) => {
  window.localStorage.setItem(IS_SUBNET_DISPLAY_NAME, value);
};
