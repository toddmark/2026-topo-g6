import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";

export default {
  components: {
    formBody
  },
  props: {
  },
  data() {
    return {
      mode: { type: "add" },
      formName: "",
      meta: "",
      form: {},
      object: { metaClass: "" }
    };
  },
  created() {
    let name = this.$route.query.form;
    this.object.metaClass = this.$route.params.meta;
    formService.get(name).then(res => {
      if (res.status == 200) {
        this.form = res.data;
        this.formName = name;
      } else {
        this.$error("加载表单失败", res);
      }
    }).catch(err => {
      this.$error("加载表单失败", err);
    })
  },
  methods: {
    goback() {
      this.$toPage("assetDB", true);
    },
    save() {
      this.$refs.form.$validate().then(valid => {
        if (valid) {
          this.$refs.form.$beforeSubmit();
          formDataService.save(this.formName, this.object).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
              this.$toPage("assetDB", true);
            } else if(res.status === 2001) {
              // do nothing
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
            console.log(err);
          })
        }
      }).catch(ex => {
        this.$error("保存失败", ex);
        console.log(err);
      })
    }
  },
  watch: {},
  computed: {
  }
};
