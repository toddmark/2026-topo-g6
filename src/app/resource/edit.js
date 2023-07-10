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
      id: null,
      mode: { type: "edit" },
      formName: "",
      meta: "",
      form: {},
      object: null
    };
  },
  async created() {
    let name = this.$route.query.form;
    this.id = this.$route.params.id;
    let res = await formService.get(name);
    if (res.status == 200) {
      this.form = res.data;
      this.formName = name;
      let objectRes = await formDataService.get(this.formName, this.id);
      if (objectRes.status == 200) {
        this.object = objectRes.data;
      }else{
        this.object = {};
        this.$message.error("加载数据失败:" + objectRes.message);
      }
    } else {
      this.$message.error("加载表单失败:" + res.message);
    }
  },
  methods: {
    goback() {
      this.$toPage("resourceDB", true);
    },
    toAdd() {
      this.$toPage({ name: "resourceAdd", params: { meta: this.meta }, query: { form: this.formName } });
    },
    save() {
      this.$refs.form.$validate().then(res => {
        formDataService.save(this.formName, this.object).then(res => {
          if (res.status == 200) {
            this.$message.success("保存成功");
            this.$toPage("resourceEdit", true);
          } else {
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
