import scriptService from "@/api/discovery/scriptService.js";
import editor from "vue-contextmenujs/vue2-ace-editor";
import metaResource from "@/app/components/meta/resource/index.vue";

export default {
  props: {
    name: ""
  },
  components: {
    metaResource,
    editor
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      discovery: {
        version: "0.0.1",
        sort:0,
        type:"inter"
      },
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "不能为空", trigger: "blur" }],
        script: [{ required: true, message: "不能为空", trigger: "blur" }]
      }
    }
  },
  methods: {
    goBack(){
      this.$toPage("discoveryScript", true);
    },
    save(){
      this.$refs.form.validate((valid) => {
        if (valid) {
          scriptService.save(this.discovery).then(res => {
            if(res.status == 200){
              this.$success("保存成功");
              this.$toPage({name: "discoveryScriptEdit", params:{ name: this.discovery.name} }, true)
            }else{
              this.$errorTip("保存失败" + res.message);
            }
          }).catch(err => {
            this.$errorTip("保存失败" + err);
            console.log(err);
          })

        } else {
          return false;
        }
      });
    },
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/mode/java");
      require("brace/theme/eclipse");
      require("brace/snippets/java");
    },
  },
};
