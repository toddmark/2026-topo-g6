const material = {
  label: "开关",
  index: 12,
  category: "basic",
  icon: "basic-switch",
  scripts: ["change", "validate"],

  data: {
    parameters: {
      type:"switch",
      defaultValue: true,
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