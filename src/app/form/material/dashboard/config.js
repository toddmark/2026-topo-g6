const material = {
  label: "仪表盘",
  index: 100,
  category: "advanced",
  icon: "basic-dashboard",
  scripts: [],

  data: {
    parameters: {
      labelPosition:"hidden",
      dashboardName: '',
      dashboardLabel: '',
    },
    style: {
    },
    rules: {
      currentValue: []
    },
  }
};

export default material;