const material = {
  label: "时间",
  index: 16,
  category: "basic",
  icon: "basic-datetime",
  scripts: ["focus", "validate"],

  data: {
    parameters: {
      validator: "none",
      type:"dateTime",//是日期加时间or单独日期
      dataType:"string",//选择的property对应的datatype是什么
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