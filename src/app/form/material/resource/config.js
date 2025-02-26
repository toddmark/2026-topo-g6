const material = {
  label: "资源",
  index: 400,
  category: "advanced",
  icon: "basic-input",
  scripts: ["change","load"],
  data: {
    parameters: {
      template: "resource",
      add: false,
      labelWidth: 120
    },
    style: {
    },
    rules: {
      currentValue: [
        { required: false, message: '不能为空', trigger: 'change' },
        { pattern: '', message: '错误', trigger: 'change' }]
    },
  }
};

export default material;