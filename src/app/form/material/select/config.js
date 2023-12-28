const material = {
  label: "下拉框",
  index: 13,
  category: "basic",
  icon: "basic-select",
  scripts: ["focus", "blur", "change", "validate"],

  data: {
    parameters: {
      enum: "",     
      options:[],
      dataType:"",//string,number,enum
      validator: "none",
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