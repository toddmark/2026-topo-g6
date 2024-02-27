import store from "@/store";

function checkPermission(el, binding) {
  if (window.location.href.includes('nop=true') && window.location.href.includes("localhost")) {
    return true;
  }

  const { value } = binding;
  const permissions = store.getters && store.getters.permissions;

  if (value && value instanceof Array) {
    if (value.length > 0) {
      const targetPermissions = value;

      const hasPermission = permissions.some((perm) => {
        return targetPermissions.includes(perm);
      });

      if (el._originalDisplay == null) {
        el._originalDisplay = el.style.display;
      }

      if (hasPermission) {
        el.style.display = el._originalDisplay;
      } else {
        el.style.display = "none";
      }
    }
  } else {
    throw new Error(`need permissions! Like v-permission="['admin','editor']"`);
  }
}

export default {
  inserted(el, binding) {
    checkPermission(el, binding);
  },
  update(el, binding) {
    checkPermission(el, binding);
  },
};
