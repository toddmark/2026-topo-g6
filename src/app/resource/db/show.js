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
      id: null,
      mode: { type: "view", id: this.$route.params.id },
      formName: "",
      meta: "",
      form: {},
      object: null,
      template: ""
    };
  },
  computed: {
  },
  async created() {
    this.meta = this.$route.params.meta;
    this.id = this.$route.params.id;
    this.template = this.$route.params.template;

    let data;
    if(this.template == "resource"){
      data = this.$store.getters.resourceMeta[this.meta];
    }else{
      data = this.$store.getters.componentMeta[this.meta];
    }
    
    let settings = data.settings;
    if (settings != null && settings.form != null && settings.form.config != null && settings.form.config != "") {
      this.formName = settings.form.config;
    }
    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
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
  mounted(){
  },
  methods: {
    close(){
    },
  },
  watch: {
  }
};