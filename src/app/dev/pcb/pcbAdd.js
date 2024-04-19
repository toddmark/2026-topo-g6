import boardCardService from "@/api/dev/boardCardService.js";
import modelService from "@/api/monitor/modelService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import ResourceModel from "@/app/components/resource-model/index.vue";

export default {
  components: {metaResource, ResourceModel},
  name: 'pcbAdd',
  data() {
    return {
      form: {
        flag: '1',
        resourceClass: '',
        model: '',
        remark: '',
      },
      root: 'switch',
      rules: {
        model: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
      },
      initialData: null,
      resourceClassOptions: []
    }
  },
  created() {
    this.form.resourceClass = this.$route.params.resourceClass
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
            name: 'pcb'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'pcb'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.resourceClass == '' && this.form.model == '') {
            this.$message({
              message: '资源类型，型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          boardCardService.createBoardCard(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "新增成功",
                type: 'success'
              });
              this.$toPage({
                name: 'pcbEdit',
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
  },
};
