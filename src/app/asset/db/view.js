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
      mode: { type: "view", id: this.$route.params.id },
      formName: "",
      meta: "",
      form: {},
      object: null
    };
  },
  computed: {
  },
  async created() {
    this.meta = this.$route.params.meta;
    this.id = this.$route.params.id;
    let formName = this.$route.query.form;
    if(formName == null || formName == ""){
      formName = this.__getMetaForm(this.meta, "ASSET", "config");
    }
    this.formName = formName;

    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
      let objectRes = await formDataService.get(this.formName, this.id);
      if (objectRes.status == 200) {
        this.object = objectRes.data;
      }else{
        this.object = {};
        this.$error("加载数据失败", objectRes);
      }
    } else {
      this.$error("加载表单失败", res);
    }
  },
  mounted(){
  },
  methods: {
    goback() {
      this.$backPage({ to: { name: "assetDB" }, close: true });
    },
    toAdd(){
    },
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
  }
};
