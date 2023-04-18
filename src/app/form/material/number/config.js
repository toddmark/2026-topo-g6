const material = {
  label: "计数器",
  index: 11,
  category: "basic",
  icon: "",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      min: 0,
      max: 10,
      step: 1,
      precision: 0,
      controlsPosition: "right",
      validator: "none",
      defaultValue: 0,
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