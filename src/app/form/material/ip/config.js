const material = {
  label: "IP",
  index: 100,
  category: "basic",
  icon: "basic-input",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      validator: "none",
      rows: 3,
      defaultValue: "",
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