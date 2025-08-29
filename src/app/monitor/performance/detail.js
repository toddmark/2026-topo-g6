import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
import { mounted } from "vue2-ace-editor";

export default {
  components: {
    formBody
  },
  props: {
  },
  data() {
    return {
      id: null,
      mode: { type: "view", id: this.$attrs.id || this.$route?.params?.id },
      formName: "",
      meta: "",
      form: {},
      object: null,
    };
  },
  computed: {
  },
  async mounted() {
    this.meta = this.$route?.params?.meta || this.$attrs.meta;
    this.id = this.$attrs.id || this.$route?.params?.id;

    this.formName = this.__getMetaForm(this.meta, "RESOURCE", "performance");
    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
      let objectRes = await formDataService.get(this.formName, this.id);
      if (objectRes.status == 200) {
        this.object = objectRes.data;
        if(this.$attrs.id == null) {
          let val = null
          if(this.__isMeta(this.object.metaClass, 'terminal') || this.__isMeta(this.object.metaClass, 'Link')) {
            val = this.object.label != null && this.object.label !== '' && this.object.label.trim()
          } else {
            val = (this.object.ip != null && this.object.ip != '' && this.object.ip.trim()) || (this.object.label != null && this.object.label != '' && this.object.label.trim())
          }
          console.log("update", this.formName);
          const { path } = this.$route;
          this.$updateVisitedView({
            path,
            subTitle: val,
            resourceInfo: this.object,
          });
        }
      }else{
        this.object = {};
        this.$message.error("加载数据失败:" + objectRes.message);
      }
    } else {
      // this.$message.error("加载表单失败:" + res.message);
      this.$errorTip("加载表单失败:" + res.message);
    }
  },
  methods: {
    close(){
    },
  },
  watch: {
  }
};
