import formService from "@/api/form/formService";
import classSelector from "@/app/components/cascader/index.vue";

export default {
  components: {classSelector},
  name: 'formAdd',
  props: {
    category: {}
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
        dataSource: {}
      },
      // back: {
      //   name: null,
      //   label: null,
      //   category: null,
      //   style: {},
      //   parameters: {},
      //   description: null,
      //   flag: '1'
      // },
      rules: {
        name: [
          { required: true, message: '请输入表单标识', trigger: 'blur' }
        ]
      },
      localCategory: this.category
    }
  },
  created() {
  },
  methods: {
    goback() {
      this.$router.go(-1)
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {

          if (this.form.label == '')
            this.form.label = this.form.name

          // this.back.name = this.form.name
          // this.back.label = this.form.label
          // this.back.dataSource = this.form.dataSource
          // this.back.category =  this.localCategory
          // this.back.description = this.form.description
          formService.addForm(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "新增成功",
                type: 'success'
              });
              this.$toPage({ name: 'resourceForm' }, true)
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