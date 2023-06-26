import formService from "@/api/form/formService";
import designer from "./tab/designer.vue";
import overview from "./tab/overview.vue";
import tableConfig from "./tab/table.vue";
import resourceMeta from "@/app/components/resourceMeta/index.vue";
import metaSelect from "@/app/components/metaSelect/index.vue";

export default {
  name: 'resourceFormEdit',
  components: {designer, overview, tableConfig, resourceMeta, metaSelect},
  props: {
    name: ""
  },
  data() {
    return {
      routeName: null,
      currentTab: "basic",
      form: {
        dataSource: {}
      },
      rules: {
        name: [
          { required: true, message: '请输入表单标识', trigger: 'blur' }
        ]
      },
      localName :this.name
    }
  },
  created() {
    this.routeName = this.$route.params.name
    this.getData()
  },
  methods: {
    getData() {
      formService.getForm(this.routeName).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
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
            } else {
              col.parameters = {}
            }
          })
          formService.editForm(formTemp).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'     
              });
              this.$toPage({ name: this.localName.replace('Edit','') }, true)
            } else
              this.$message.error(res.message)
          })
        } else {
          return false;
        }
      });
    },

  },
};