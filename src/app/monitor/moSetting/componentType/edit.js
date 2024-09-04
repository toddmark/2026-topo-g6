import componentTypeService from '@/api/cmdb/componentTypeService.js';
import imgSetting from '@/app/components/imgSetting';
import enumSelect from '@/app/components/enum/select';
import { debounce } from "lodash";

export default {
  name: 'componentTypeEdit',
  components: {
    imgSetting,
    enumSelect,
  },
  data() {
    const validateProperties = (rule, value, callback) => {
      // if (Object.keys(value).length === 0) {
      //   callback(new Error('属性至少配置一条'));
      // }
      callback();
    };
    return {
      root: "",
      form: {
        id: null,
        name: "",
        label: "",
        icon: "",
        description: "",
        flag: "1",
        properties: {}
      },
      propertiesArray: [],
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        properties: [
          { required: true, validator: validateProperties, trigger: 'change' }
        ]
      },
      propRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        dataType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      tableConfig: {
        selectMode: false,
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#409EFF"}
          }
        },
        columns: [
          { name: "name", label: "标识", width: 100, isRequired: true, sortable: false },
          { name: "label", label: "名称", width: 120, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type:"enum", enum: 'meta_property_type', isRequired: true, sortable: false },
          { name: "length", label: "长度", width: 100, sortable: false },
          { name: "decimals", label: "小数位数", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 60, widthFixed: true, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }
        ],
        operation: {
          width: 80,
          actions: [
            { label: "修改", icon: "edit", act: this.editProp },
            { label: "删除", icon: "delete", act: this.delProp, validate: (row, index) => {
              return row.flag == "1";
            }
          }]
        },
        sort: {},
      },
      propForm: {
        name: "",
        label: "",
        dataType: "STRING",
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        flag: "1"
      },
      addPropertiesVisible: false,
      isPropEdit: false,
      propDetailVisible: false,
      propDetailData: {},
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.name = this.$route.params.name
    this.getComponentType().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'propertiesArray'] )
      })
    })
  },
  methods: {
    getComponentType() {
      return componentTypeService.queryComponentTypeByName(this.form.name).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.propertiesArray = Object.values(this.form.properties)
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "componentType",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "componentType",
          },
          close: true,
        });
      }
    },
    goAdd() {
      this.$toPage({
        name: 'componentTypeAdd'
      });
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.name != '' && !numRe.test(this.form.name)) {
            this.$message({
              message: '标识必须为英文、数字或下划线',
              type: 'warning',
            })
            return false
          }
          if (this.form.label == '') {
            this.form.label = this.form.name
          }
          if (Object.keys(this.form.properties).length === 0) {
            this.$message({
              message: '属性至少配置一条',
              type: 'warning',
            });
            return false;
          }
          componentTypeService.editComponentType(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              // this.$toPage({ name: 'componentType' }, true)
              this.getComponentType().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    createProperties() {
      this.isPropEdit = false
      this.addPropertiesVisible = true
    },
    editProp(row) {
      this.isPropEdit = true
      this.propForm = JSON.parse(JSON.stringify(row))
      this.addPropertiesVisible = true
    },
    delProp({name}) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.propertiesArray.splice(this.propertiesArray.findIndex(item => item.name == name), 1)
        Reflect.deleteProperty(this.form.properties, name)
      })
    },
    dialogPropertiesDel() {
      this.addPropertiesVisible = false
      this.propForm = {
        name: "",
        label: "",
        dataType: "STRING",
        propForm: this.form.name,
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        flag: "1"
      }
    },
    dialogPropertiesAdd() {
      this.$refs.form2.validate(async (valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.propForm.name != '' && !numRe.test(this.propForm.name)) {
            this.$message({
              message: '属性标识必须为英文、下划线或数字',
              type: 'warning',
            })
            return false
          }
          if (this.propForm.name != '' && /^\d/.test(this.propForm.name)) {
            this.$message({
              message: '属性标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if(!this.isPropEdit) { // 新增属性
            if(Object.keys(this.form.properties).includes(this.propForm.name)) {
              this.$message({
                message: '属性标识不能重复',
                type: 'warning',
              });
              return
            }
            this.propertiesArray.push(this.propForm)
          } else { // 编辑
            const index = this.propertiesArray.findIndex(item => item.name == this.propForm.name)
            this.propertiesArray.splice(index, 1, this.propForm)
          }
          if(this.propForm.label === '') {
            this.propForm.label = this.propForm.name
          }
          this.form.properties[this.propForm.name] = this.propForm
          this.addPropertiesVisible = false
        } else {
          return false
        }
      })
    },
    openPropDialog(data) {
      this.propDetailData = data
      this.propDetailVisible = true
    },
    dataTypeChange() {
      if(!Reflect.has(this.propForm, 'length')) {
        this.$set(this.propForm, 'length', 255)
      }
      if(!Reflect.has(this.propForm, 'decimals')) {
        this.$set(this.propForm, 'decimals', 2)
      }
      if(!Reflect.has(this.propForm, 'defaultValue')) {
        this.$set(this.propForm, 'defaultValue', "")
      } else {
        this.propForm.defaultValue = ""
      }
      if(this.propForm.dataType === 'BOOLEAN'){
        this.$set(this.propForm, 'defaultValue', "0")
      }
      if(this.propForm.dataType === 'TIMESTAMP'){
        this.$set(this.propForm, 'defaultValue', "${CURRENT_TIMESTAMP}")
      }
      if(this.propForm.dataType === 'ENUM' && (!Reflect.has(this.propForm, 'settings') || this.propForm.settings == null)){
        this.$set(this.propForm, 'settings', {})
      }
    },
  },
  computed: {
    defaultDate:{
      get(){
        if(this.propForm.defaultValue == "${CURRENT_TIMESTAMP}"){
          return true;
        }else{
          return false;
        }
      },
      set(val){
        if(val){
          this.$set(this.propForm, 'defaultValue', "${CURRENT_TIMESTAMP}")
        }else{
          this.$set(this.propForm, 'defaultValue', "")
        }
      }
    },
  }
};
