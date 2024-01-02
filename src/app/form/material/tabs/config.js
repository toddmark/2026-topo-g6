const material = {
  label: "标签页",
  index: 20,
  category: "layout",
  icon: 'layout-tabs',
  scripts: ["focus", "blur"],

  data: {
    parameters: {
      position: "top",
      type: "default"
    },
    style: {
    },
    children: [{
      name:"tab_first",
      label:"标签",
      type: "tab",
      readonly:false,
      hidden:false,
      style: {
      },
      children: [],
      rules: {
      },
    }],
    rules: {
    },
  },
};

export default material;