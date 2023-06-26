import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formDetail from "@/app/form/running/detail.vue";

export default {
  components: {
    formDetail
  },
  props: {
  },
  data() {
    return {
      mode: { type: "add" },
      formName: "",
      meta: "",
      form: {},
      object: { metaClass : ""}
    };
  },
  created() {
    let name = this.$route.query.form;
    this.object.metaClass = this.$route.query.meta;
    formService.getForm(name).then(res => {
      if (res.status == 200) {
        this.form = res.data;
        this.formName = name;
      } else {
        this.$message.error("加载表单失败:" + res.message);
      }
    }).catch(err => {
      this.$message.error(err);
    })
  },
  methods: {
    goback() {
      this.$toPage("resourceDB", true);
    },
    save() {
      this.$refs.form.$validate().then(res => {
        formDataService.save(this.formName, this.object).then(res => {
          if (res.status == 200) {
            this.$message.success("保存成功");
            this.$toPage("resourceDB", true);
          }else{
            this.$message.error(res.message);
          }
        }).catch(err => {
          this.$message.error("保存失败");
          console.log(err);
        })
      }).catch(err => {
        this.$message.error("保存失败");
        console.log(err);
      })
    }
  },
  watch: {},
  computed: {
  }
};
