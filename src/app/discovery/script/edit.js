import scriptService from "@/api/discovery/scriptService.js";
import editor from "vue-contextmenujs/vue2-ace-editor";
import metaResource from "@/app/components/meta/resource/index.vue";
import { debounce } from "lodash";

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
    scriptService.get(this.$route.params.name).then(res => {
      if(res.status == 200){
        this.discovery = res.data;
        this.$nextTick(() => {
          this.$watchPropsChange(['discovery'] )
        })
      }else{
        this.$error("读取失败", res);
      }
    }).catch(err => {

    })
  },
  data() {
    return {
      discovery: {
        version: "0.0.1"
      },
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "不能为空", trigger: "blur" }],
        script: [{ required: true, message: "不能为空", trigger: "blur" }]
      }
    }
  },
  watch: {
    "discovery.name": {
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
  methods: {
    goBack(){
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage("discoveryScript", true);
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage("discoveryScript", true);
      }
    },
    save(){
      this.$refs.form.validate((valid) => {
        if (valid) {
          scriptService.save(this.discovery).then(res => {
            if(res.status == 200){
              this.$success("保存成功");
              this.discovery = res.data;
              this.$nextTick(() => {
                this.unsave = false
              })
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
