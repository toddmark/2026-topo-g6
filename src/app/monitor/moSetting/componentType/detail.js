import componentTypeService from '@/api/cmdb/componentTypeService.js';
import imgSetting from '@/app/components/imgSetting';
import { debounce } from "lodash";

export default {
  name: 'componentTypeDetail',
  components: {
    imgSetting
  },
  data() {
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
        sort: {},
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
    this.getComponentType()
  },
  methods: {
    getComponentType() {
      componentTypeService.queryComponentTypeByName(this.form.name).then(res => {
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
      this.$backPage({
        to: {
          name: "componentType",
        },
        close: true,
      });
    },
    goAdd() {
      this.$toPage({
        name: 'componentTypeAdd',
      });
    },
    goEdit() {
      this.$toPage({
        name: 'componentTypeEdit',
        params: {
          name: this.form.name
        }
      }, true)
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.form.label == '')
            this.form.label = this.form.name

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
              this.$toPage({ name: 'componentType' }, true)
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
    openPropDialog(data) {
      this.propDetailData = data
      this.propDetailVisible = true
    },
  },
  computed: {
    defaultDate:{
      get(){
        if(this.propDetailData.defaultValue == "${CURRENT_TIMESTAMP}"){
          return true;
        }else{
          return false;
        }
      },
      set(val){
        if(val){
          this.$set(this.propDetailData, 'defaultValue', "${CURRENT_TIMESTAMP}")
        }else{
          this.$set(this.propDetailData, 'defaultValue', "")
        }
      }
    },
  }
};
