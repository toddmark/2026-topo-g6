import { chunk } from "lodash";
import toolService from '@/api/operation/toolService.js';
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { getArray } from "@/utils";

export default {
  components: {
    toolsDialog,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      current: "",
      currentTool : "",
      tools: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      act: getDefaultConfig(),
    }
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
    current: {
      handler(val) {
        if (val != null && val != "") {
          this.tools.splice(0, this.tools.length);
          toolService.getTools(this.current).then(res => {
            if (res.status == 200) {
              const data = getArray(res.data);
              this.tools = chunk(data, 4);
            } else {
              // this.$message.error("读取工具失败:" + res.message);
              this.$errorTip("读取工具失败:" + res.message);
            }
          }).catch(err => {
            // this.$message.error("读取工具失败:" + err);
            this.$errorTip("读取工具失败:" + err);
          })
        }
      },
      immediate: true
    },
  },
  created() {
    this.treeData = this.$store.getters.resourceTree.children;
    this.current = this.treeData[0].name;
  },
  methods: {
    metaChange(data) {
      this.current = data.name;
    },
    onClick(tool){
      this.currentTool = tool;
    },
    openAct(tool, index){
      const config = name2Config(tool.name);

      if (!config) return;

      config.visible = true;

      this.act = config;
    },
  },
};
