const material = {
  label: "仪表盘",
  index: 100,
  category: "basic",
  icon: "basic-dashboard",
  scripts: [],

  data: {
    parameters: {
      validator: "none",
      category: "",
      defaultValue: "",
      dashboardName: '',
      formConfig: {},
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