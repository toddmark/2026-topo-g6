const material = {
  label: "组织",
  index: 100,
  category: "advanced",
  icon: "advanced-org",
  scripts: ["change", "validate"],

  data: {
    parameters: {
      validator: "none",
      defaultValue: "",
    },
    style: {
    },
    rules: {
      currentValue: [
        { required: false, message: '不能为空', trigger: 'change' }
      ]
    },
  }
};

export default material;