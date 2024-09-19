const material = {
  label: "数值",
  index: 11,
  category: "basic",
  icon: "basic-number",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      min: 0,
      max: 10,
      step: 1,
      precision: 0,
      controls:true,
      controlsPosition: "right",
      validator: "none",
      defaultValue: 0,
      labelWidth: 120,
      unit: null,
      unitConvert: false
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