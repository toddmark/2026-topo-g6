import discoveryScriptService from "@/api/monitor/discoveryScriptService.js";
import editor from "vue2-ace-editor";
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
    discoveryScriptService.get(this.$route.params.name).then(res => {
      if(res.status == 200){
        this.discovery = res.data;
      }else{
        this.$message.error("读取失败:" + res.message);
      }
    }).catch(err => {

    })
  },
  data() {
    return {
      names: ['1', '2'],
      discovery: {
        version: "0.0.1"
      },
      rules: {
        name: [{ required: true, message: "标识不能为空", trigger: "blur" }],
        label: [{ required: true, message: "名称不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "资源类型不能为空", trigger: "blur" }],
        script: [{ required: true, message: "脚本不能为空", trigger: "blur" }]
      }
    }
  },
  methods: {
    goBack(){
      this.$toPage("devDiscovery", true);
    },
    save(){
      discoveryScriptService.save(this.discovery).then(res => {
        if(res.status == 200){
          this.$message.success("保存成功");
          this.discovery = res.data;
        }else{
          this.$message.error("保存失败:" + res.message);
        }
      }).catch(err => {
        this.$message.error("保存失败:" + err);
        console.log(err);
      })
    },
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/mode/java");
      require("brace/theme/eclipse");
      require("brace/snippets/java");
    },
  },
};