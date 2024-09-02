import devicePanelService from "@/api/dev/devicePanelService.js";
import modelService from "@/api/monitor/modelService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import ResourceModel from "@/app/components/resource-model/index.vue";

export default {
  components: {metaResource, metaSelect, resourcePicker, ResourceModel},
  name: 'devicePanelAdd',
  data() {
    return {
      form: {
        name: '',
        flag: '1',
        label: '',
        panelType: 1,
        resourceClass: '',
        model: '',
        resourceIds: '',
        remark: '',
      },
      resourceIdArr: [],
      // root: 'Network',
      root: 'network',
      rules: {
        name: [
          { required: true, message: '标识不能为空，要求以字母开头，仅可以包含字母、数字、下划线，长度限制3-20个字符', trigger: 'blur', pattern:'^[a-zA-Z][a-zA-Z0-9_]{2,19}$' },
        ],
      },
      panelTypeOptions: [{label: '网络设备', value: 1}],
      initialData: null,
      resourceClassOptions: []
    }
  },
  created() {
    this.getManufacturerOptions()
  },
  watch: {
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({ to: { name: "devicePanel" }, close: true });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({ to: { name: "devicePanel" }, close: true });
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if(this.form.resourceClass == '' && this.form.model == '' &&  this.form.resourceIds == '') {
            this.$message({
              message: '资源类型，型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          if(this.form.resourceIds != null && this.form.resourceIds != '') {
            this.form.resourceClass = ''
            this.form.model = ''
          } else if(this.form.resourceClass != null && this.form.resourceClass != '') {
            this.form.resourceIds = ''
          }
          if (this.form.label == ''){
            this.form.label = this.form.name
          }
          devicePanelService.createPanel(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "新增成功",
                type: 'success'
              });
              this.$toPage({
                name: 'devicePanelEdit',
                params: {
                  id: res.data.id
                }
              }, true)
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
    resourceIdArrChange(arr) {
      this.form.resourceIds = arr.join(',')
    },
    manufacturerChange() {
      this.form.model = ''
    },
    getManufacturerOptions() {
      return modelService.queryMetaClasses().then((res) => {
        if (res.status == 200) {
          const networkArr = []
          this.addMetaClass('network', networkArr)
          this.resourceClassOptions = res.data.filter(item => networkArr.includes(item.name)).map(item => ({
            label: item.label,
            value: item.name
          }))
        }
      });
    },
    resourceChange(params, params2) {
      this.resourceMetaArr = params2 && params2.length > 0? params2.map(param => param.metaClass): []
      this.form.resourceIds = params.join(',')
    },
    addMetaClass(name, arr) {
      arr.push(name)
      let meta = this.__getMetaClass(name)
      if (meta && meta.children && meta.children.length > 0) {
        for (let item of meta.children) {
          this.addMetaClass(item.name, arr)
        }
      }
    },
  },
};
