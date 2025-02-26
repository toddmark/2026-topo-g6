const material = {
  label: "IP",
  index: 100,
  category: "basic",
  icon: "basic-ip",
  scripts: ["change", "validate"],

  data: {
    parameters: {
      validator: "none",
      rows: 3,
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