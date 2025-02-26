const material = {
  label: "附件",
  index: 100,
  category: "basic",
  icon: "basic-attachment",
  scripts: ["finish"],

  data: {
    parameters: {
      validator: "none",
      category: "",
      defaultValue: "",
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