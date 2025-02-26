const material = {
  label: "元类型",
  index: 500,
  category: "advanced",
  icon: "basic-input",
  scripts: [],
  data: {
    parameters: {
      defaultValue: "",
      template: "RESOURCE",
      labelWidth: 120
    },
    style: {
    },
    rules: {
      currentValue: [
        { required: false, message: '不能为空', trigger: 'blur' },
        { pattern: '', message: '错误', trigger: 'blur' }]
    },
  }
};

export default material;