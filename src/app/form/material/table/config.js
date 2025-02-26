const material = {
  label: "表格",
  index: 200,
  category: "advanced",
  icon: "advanced-table",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      action: {
        create: true,
        select: true,
        update: true,
        delete: true
      },
      limit: -1,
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