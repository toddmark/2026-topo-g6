const BEEN_REQUESTED_PERMISSION = "beenRequestedPermission";

export const setBeenRequestedPermissionFlag = () => {
  return sessionStorage.setItem(BEEN_REQUESTED_PERMISSION, "1");
};
export const getBeenRequestedPermissionFlag = () => {
  return sessionStorage.getItem(BEEN_REQUESTED_PERMISSION);
};
export const removeBeenRequestedPermissionFlag = () => {
  return sessionStorage.removeItem(BEEN_REQUESTED_PERMISSION);
};
