const material = {
  label: "资源",
  index: 400,
  category: "advanced",
  icon: "basic-input",
  scripts: ["change","load"],
  data: {
    parameters: {
      template: "resource"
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