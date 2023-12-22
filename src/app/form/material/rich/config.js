const material = {
  label: "富文本",
  index: 17,
  category: "basic",
  icon: "basic-rich",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      validator: "none",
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