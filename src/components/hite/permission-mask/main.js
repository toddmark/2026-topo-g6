export default {
  name: "HitePermissionMask",
  props: {
    value: {
      type: String,
      default: () => "",
    },
    useDefaultMask: {
      type: Boolean,
      default: true,
    },
    defaultText: {
      type: String,
      default: () => "当前角色无查看权限",
    },
  },
};
