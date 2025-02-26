const material = {
  label: "单选框",
  index: 14,
  category: "basic",
  icon: "basic-radio",
  scripts: ["change","input", "validate"],

  data: {
    parameters: {
      enum: "",     
      options:[],
      type: 'radio',
      dataType:"",//string,number,enum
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