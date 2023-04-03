import formService from "@/api/form/formService";
import designer from "./tab/designer.vue";
import overview from "./tab/overview.vue";
import classSelector from "@/app/components/cascader/index.vue";

export default {
  name: 'formEdit',
  components: {designer, overview, classSelector},
  props: {
    name: ""
  },
  data() {
    return {
      routeName: null,
      form: {
        dataSource: {}
      },
      // back: {
      //   name: '',
      //   label: '',
      //   description: ''
      // },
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
      formService.queryFormByName(this.routeName).then(res => {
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


          // this.back.name = this.form.name
          // this.back.label = this.form.label
          // this.back.description = this.form.description
          formService.editForm(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success',
                onClose: () => {
                  this.$toPage({ name: 'resourceForm' }, true)
                }
              });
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