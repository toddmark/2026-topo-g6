export default {
  methods: {
    globalConfig() {
      this.$refs["globalConfigDialog"].visible = true;
    },
    updateTopoConfig(name, newVal) {
      // todo: 几个修改点 watch topoConfig emit 修改 topoConfig
      console.log(`☢️ ~ updateTopoConfig ~ name, newVal:`, name, newVal)
      if (newVal?.nodeStyle === "card") {
        this.graph.removeHulls();
      }
      if (!name) {
        const nodes = this.graph.findAllByState("node", "selected");
        this.config.nodeStyle = newVal.nodeStyle;
        if (typeof newVal === "object" && nodes.length === 0) {
          // 仅当没有选择节点是，触发全局配置更新
          this.config = {
            ...this.config,
            ...newVal,
          };
        }
        if (this.$refs.topoTool.handlePermission()) {
          this.$refs.topoTool.showSaveTip = true;
        }
        return;
      }
      if (typeof name === "string") {
        this.config[name] = newVal;
      }
      if (name instanceof Array) {
        name.forEach((key) => {
          this.config[key] = newVal[key];
        });
      }
      if (typeof name === "object") {
        this.config = { ...this.config, ...name };
      }
    },
  },
};
