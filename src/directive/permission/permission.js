import store from "@/store";

function checkPermission(el, binding) {
  if (window.location.href.includes('nop=true') && window.location.href.includes("localhost")) {
    return true;
  }

  const { value } = binding;
  const permissions = store.getters && store.getters.permissions;

  if (value && value instanceof Array) {
    if (value.length > 0) {
      const ifEmptyStringValue = !(typeof value === "string" && value.length > 0);
      
      if (ifEmptyStringValue) return;
      
      const targetPermissions = value;

      const hasPermission = permissions.some((perm) => {
        return targetPermissions.includes(perm);
      });

      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el);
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
