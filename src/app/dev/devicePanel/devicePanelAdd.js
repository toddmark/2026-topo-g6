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
          { required: true, message: '不能为空', trigger: 'blur' }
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
          this.$toPage({
            name: 'devicePanel'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'devicePanel'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.name != '' && !numRe.test(this.form.name)) {
            this.$message({
              message: '背板标识必须为英文、下划线或数字',
              type: 'warning',
            })
            return false
          }
          if (this.form.name != '' && /^\d/.test(this.form.name)) {
            this.$message({
              message: '背板标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if (this.form.name != '' && (this.form.name.length < 3 || this.form.name.length > 20)) {
            this.$message({
              message: '背板标识长度3-20个字符',
              type: 'warning',
            })
            return false
          }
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
          this.resourceClassOptions = res.data.map(item => ({
            label: item.label,
            value: item.name
          }))
        }
      });
    },
    resourceChange(params, params2) {
      this.resourceMetaArr = params2 && params2.length > 0? params2.map(param => param.metaClass): []
      this.form.resourceIds = params.join(',')
    }
  },
};