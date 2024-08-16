import { copySampleArray } from "@/utils/index";

export const isSelectedRolesChange = (params = {}) => {
  const originalTableRoleSelected = copySampleArray(
    params.originalTableRoleSelected
  );
  const currentTableRoleSelected = copySampleArray(
    params.currentTableRoleSelected
  );

  if (originalTableRoleSelected.length !== currentTableRoleSelected.length) {
    return true;
  }

  const originalTableRoleSelectedMap = originalTableRoleSelected.reduce(
    (map, item) => {
      const { id } = item;

      if (id != null && id !== "") {
        map.set(id, true);
      }

      return map;
    },
    new Map()
  );

  for (let i = 0; i < currentTableRoleSelected.length; i++) {
    const currentSelectedItem = currentTableRoleSelected[i];
    const { id } = currentSelectedItem;
    const hasIdInOriginal = originalTableRoleSelectedMap.get(id) === true;

    if (!hasIdInOriginal) {
      return true;
    }
  }

  return false;
};
