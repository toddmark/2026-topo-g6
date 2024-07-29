import formService from "@/api/form/formService";
import designer from "./tab/designer.vue";
import overview from "./tab/overview.vue";
import tableConfig from "./tab/table.vue";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import { debounce } from "lodash";

export default {
  components: {designer, overview, tableConfig, metaResource, metaSelect},
  props: {
    name: ""
  },
  data() {
    return {
      formName: null,
      currentTab: "basic",
      form: {
        dataSource: {}
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      localName :this.name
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
    this.formName = this.$route.params.name
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
    getData() {
      return formService.get(this.formName).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
        } else {
          this.$error("读取失败", res.message);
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
          this.$toPage({
            name: this.localName.replace('Edit','')
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: this.localName.replace('Edit','')
        }, true)
      }
    },
    goAdd() {
      this.$toPage({
        name: this.localName.replace('Edit','Add')
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.label == '')
            this.form.label = this.form.name

          const columns = this.form.tableConfig.columns
          const formTemp = JSON.parse(JSON.stringify(this.form))
          formTemp.tableConfig.columns = columns
          formTemp.tableConfig.columns.forEach(col => {
            const params = col.parameters
            if(col.type === 'enum') {
              col.parameters = {enum: params.enum}
            } else if(col.type === 'router') {
              col.parameters = {router: params.router}
            } else if(col.type === 'eval') {
              col.parameters = {eval: params.eval}
            } else if(col.type === 'html') {
              col.parameters = {html: params.html}
            } else if(col.type === 'vue') {
              col.parameters = {vue: params.vue}
            } else if(col.type === 'perf') {
              col.parameters = {}
              if(params.unit != null && params.unit != ""){
                col.parameters = {...col.parameters, unit: params.unit};
              }
              if(params.progress != null) {
                col.parameters = {...col.parameters, progress: params.progress};
              }
            } else {
              if(params.unit != null && params.unit != ""){
                col.parameters = {unit: params.unit};
              }else{
                col.parameters = {}
              }
            }
          })
          formService.update(formTemp).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'     
              });
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
            } else
              this.$error("更新失败", res.message)
          })
        } else {
          return false;
        }
      });
    },

  },
};