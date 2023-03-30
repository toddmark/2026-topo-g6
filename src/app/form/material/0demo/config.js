const material = {
  name: "demo",
  label: "DEMO",
  index: 1000,
  disabled: true,
  category: "hidden",
  icon: "",

  drag: "view",

  data: {
    parameters: {
      inputType: "text",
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
