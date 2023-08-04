import formService from "@/api/form/formService";
import resourceMeta from "@/app/components/resourceMeta/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import resourceSelect from "@/app/components/resource/select/index.vue";

export default {
  components: {resourceMeta, metaSelect, resourceSelect},
  name: 'resourceFormAdd',
  props: {
    category: {},
    name: ""
  },
  data() {
    return {
      resId: null,
      form: {
        name: '',
        label: '',
        description: '',
        category:  this.category,
        style: {},
        parameters: {},
        flag: '1',
        dataSource: {template: this.category}
      },
      rules: {
        name: [
          { required: true, message: '请输入表单标识', trigger: 'blur' }
        ],
        "dataSource.name": [
          { required: true, message: '请选择类型', trigger: 'blur' }
        ],
      },
      localName :this.name
    }
  },
  created() {
  },
  methods: {
    goback() {
      this.$router.go(-1)
    },
    save() {
      if(this.form.dataSource.name == null || this.form.dataSource.name == ""){
        this.$message.error("类型不能为空");
        return;
      }
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.label == ''){
            this.form.label = this.form.name
          }
          if (this.category == "resource" && this.form.dataSource.name == ''){
            this.form.dataSource.name = "Resource"
          }
          formService.create(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "新增成功",
                type: 'success'
              });
              this.$toPage({ name: this.localName.replace('Add','') }, true)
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