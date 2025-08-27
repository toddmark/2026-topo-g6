import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
import credential from "./credential.vue";

export default {
  components: {
    formBody,
    credential
  },
  props: {
    propMeta: {},
    propId: {},
  },
  data() {
    return {
      id: null,
      status: 200,
      mode: { type: "view", id: this.propId || this.$route?.params?.id || this.$attrs.id },
      formName: "",
      meta: "",
      form: {},
      object: null,
      credentialConfig: {
        visible: false,
      },
    };
  },
  computed: {
  },
  async created() {
    this.meta = this.propMeta || this.$route?.params?.meta || this.$attrs.meta;
    this.id = this.propId || this.$route?.params?.id || this.$attrs.id
    let formName = this.$route.query.form;
    if(formName == null || formName == ""){
      formName = this.__getMetaForm(this.meta, "RESOURCE", "config");
    }
    this.formName = formName;

    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
      let objectRes = await formDataService.get(this.formName, this.id);
      this.status = objectRes.status;
      if (objectRes.status == 200) {
        this.object = objectRes.data;
        if(this.$attrs.id == null) {
          const val = (this.object.ip != null && this.object.ip != '' && this.object.ip.trim()) || (this.object.label != null && this.object.label != '' && this.object.label.trim())
          const { path } = this.$route;
          this.$updateVisitedView({
            path,
            subTitle: val,
            resourceInfo: this.object,
          });
        }
      }else if(objectRes.status != 404){
        this.object = {};
        // this.$message.error("加载数据失败:" + objectRes.message);
        this.$errorTip("加载数据失败:" + objectRes.message);
      }
    } else {
      // this.$message.error("加载表单失败:" + res.message);
      this.$errorTip("加载表单失败:" + res.message);
    }
  },
  mounted(){
  },
  methods: {
    goback() {
      this.$backPage({
        to: {
          name: "resourceDB",
        },
        close: true,
      });
    },
    toEdit(){
      this.$toPage({name: "resourceEdit", params: {meta: this.meta, id: this.id}}, true);
    },
    openCredential(){
      this.credentialConfig.visible = true;
    },
    confirmCredential(){
      this.closeCredential();
    },
    closeCredential(){
      this.credentialConfig.visible = false;
    },
    toAdd() {
      this.$toPage({ name: "resourceAdd", params: { meta: this.meta }, query: { form: this.formName } });
    },
  },
  watch: {
  }
};
