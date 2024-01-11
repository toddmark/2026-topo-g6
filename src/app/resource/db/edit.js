import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
import { debounce } from "lodash";

export default {
  components: {
    formBody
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
    // let name = this.$route.query.form;
    this.meta = this.$route.params.meta
    this.formName = this.__getMetaForm(this.meta, "RESOURCE", "config");
    this.id = this.$route.params.id;
    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
      let objectRes = await formDataService.get(this.formName, this.id);
      if (objectRes.status == 200) {
        this.object = objectRes.data;
        const val = (this.object.ip != null && this.object.ip != '' && this.object.ip.trim()) || (this.object.label != null && this.object.label != '' && this.object.label.trim())
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }else{
        this.object = {};
        // this.$message.error("加载数据失败:" + objectRes.message);
        this.$errorTip("加载数据失败:" + objectRes.message);
      }
    } else {
      // this.$message.error("加载表单失败:" + res.message);
      this.$errorTip("加载表单失败:" + res.message);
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
            this.$success("保存成功");
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        }).catch(err => {
          // this.$message.error("保存失败");
          this.$errorTip("保存失败");
          console.log(err);
        })
      }).catch(err => {
        // this.$message.error("保存失败");
        this.$errorTip("保存失败");
        console.log(err);
      })
    }
  },
};
