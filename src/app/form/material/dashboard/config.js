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
      labelWidth: 120
    },
    style: {
    },
    rules: {
      currentValue: []
    },
  }
};

export default material;