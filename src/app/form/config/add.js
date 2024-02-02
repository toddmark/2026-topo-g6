import formService from "@/api/form/formService";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";

export default {
  components: {metaResource, metaSelect},
  name: 'resourceFormAdd',
  props: {
    category: {},
    name: ""
  },
  data() {
    return {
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
          { required: true, message: '不能为空', trigger: 'blur' },
          {
            pattern: /^[a-zA-Z0-9_]+$/,
            message: "类型标识必须为英文、下划线或数字",
          },
        ],
        "dataSource.name": [
          { required: true, message: '不能为空', trigger: 'blur' }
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
      // if(this.form.dataSource.name == null || this.form.dataSource.name == ""){
      //   this.$error("类型不能为空");
      //   return;
      // }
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
              this.$error("新增失败", res.message)
          })
        } else {
          return false;
        }
      });
    },

  },
};