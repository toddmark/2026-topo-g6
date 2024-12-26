import { chunk } from "lodash";
import toolService from '@/api/operation/toolService.js';
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { getArray } from "@/utils";
import { filterTree } from "@/utils/tree";

export default {
  components: {
    toolsDialog,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      selectedData: null,
      current: "",
      currentTool: "",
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
              res.data.push({
                "description": "sqlsqlsqlsqlsqlsqlsqlsqlsqlsqlsql",
                "icon": "tool-sql",
                "id": 99,
                "label": "sql浏览",
                "name": "sql"
              })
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
    const treeData = filterTree({
      root: this.$store.getters.resourceTree.children,
      condition: ({ node, level, parent }) => {
        const filterOutName = ["Link", "Subnet", "device"];
        return node.name && !filterOutName.includes(node.name);
      },
    });

    this.treeData = getArray(treeData);
    this.current = this.treeData[0]?.name || this.current;
    this.selectedData = this.treeData[0] || this.selectedData;
  },
  mounted() {
    this.$refs.tree.setCurrentKey(this.selectedData.name);
  },
  methods: {
    metaChange(data) {
      this.current = data.name;
      this.selectedData = data;
    },
    onClick(tool) {
      this.currentTool = tool;
    },
    openAct(tool, index) {
      const config = name2Config(tool.name);

      if (!config) return;

      const { name: metaClass } = this.selectedData;

      config.props.metaClass = metaClass;
      config.visible = true;

      this.act = config;
    },
  },
};
