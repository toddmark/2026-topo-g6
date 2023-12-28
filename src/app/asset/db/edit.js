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
  watch: {
    "object.label": {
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
      } else {
        this.object = {};
        this.$error("加载数据失败", objectRes);
      }
    } else {
      this.$error("加载表单失败", res);
    }
  },
  methods: {
    goback() {
      this.$toPage("assetDB", true);
    },
    toAdd() {
      this.$toPage({ name: "assetAdd", params: { meta: this.meta }, query: { form: this.formName } });
    },
    save() {
      this.$refs.form.$validate().then(valid => {
        if (valid) {
          formDataService.save(this.formName, this.object).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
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
        console.log(ex);
      })
    }
  },
  computed: {
  }
};
