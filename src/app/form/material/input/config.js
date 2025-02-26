const material = {
  label: "输入",
  index: 10,
  category: "basic",
  icon: "basic-input",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      inputType: "text",
      validator: "none",
      rows: 3,
      defaultValue: "",
      max: 200,
      unit: null,
      unitConvert: false,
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