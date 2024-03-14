import devicePanelService from "@/api/dev/devicePanelService.js";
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
        manufacturer: '',
        model: '',
        resourceIds: '',
        remark: '',
      },
      resourceIdArr: [],
      // resourceClass: 'Network',
      resourceClass: 'network',
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      panelTypeOptions: [{label: '网络设备', value: 1}],
      initialData: null
    }
  },
  created() {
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
          if(this.form.manufacturer == '' && this.form.model == '' &&  this.form.resourceIds == '') {
            this.$message({
              message: '厂商型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          if(this.form.resourceIds != null && this.form.resourceIds != '') {
            this.form.manufacturer = ''
            this.form.model = ''
          } else if(this.form.manufacturer != null && this.form.manufacturer != '') {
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
    }
  },
};