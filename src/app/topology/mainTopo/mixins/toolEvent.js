import { getAlignType } from "../../g6Assets/utils";

export default {

  data() {
    return {};
  },

  mounted() { },

  methods: {
    /**
     *
     * @param {*} this 拓扑图 Vue 实例
     * @param {*} topoToolVue 工具栏 Vue 实例
     * @param {*} type 按钮类型
     * @returns
     */
    emitToolsClick(topoToolVue, type) {
      if (!this.graph) {
        return;
      }
      switch (type) {
        case "preview":
          topoToolVue.isEdit = false;
          this.$refs["rightAttrBox"].toggleVisible(false);
          this.graph.setMode("default");
          break;
        case "edit":
          topoToolVue.isEdit = true;
          this.graph.setMode("editNode");
          break;
        case "save":
          this.save();
          break;

        case "addNode":
          topoToolVue.showAddList = !topoToolVue.showAddList;
          // this.$emit("emitToolsClick", "addNode");
          break;
        case "addEdge":
          this.addEdge(topoToolVue.activeType === "addEdge");
          break;

        case "zoomOut":
          this.graph.zoom(1.1);
          break;
        case "zoomIn":
          this.graph.zoom(0.9);
          break;
        case "restore":
          this.graph.zoomTo(1);
          this.graph.moveTo(0, 0);
          break;
        case "adjust":
          this.graph.fitView(20);
          break;
        case "eagleEye":
          const domEagleEye =
            document.getElementsByClassName("topo-tools-minimap")[0];
          if (!domEagleEye) {
            return;
          }
          if (this.eagleEye) {
            domEagleEye.style.display = "none";
            this.eagleEye = false;
          } else {
            domEagleEye.style.display = "block";
            this.eagleEye = true;
          }
          break;
        case "snapshot":
          const appDom = document.getElementsByClassName("app-main")[0];
          const bgColor = window.getComputedStyle(appDom).backgroundColor;
          this.graph.downloadFullImage(this.graphTitle, "image/png", {
            backgroundColor: bgColor,
            padding: [15, 15, 15, 15],
          });
          break;
        case "layoutType":
          let layoutConfig = {
            "concentric": {
              type: "concentric",
              preventOverlap: true,     // 可选，必须配合 nodeSize
              nodeSize: 100,             // 可选
            },
            "radial": {
              type: "radial",
              preventOverlap: true,     // 可选，必须配合 nodeSize
              nodeSize: 50,
              linkDistance: 100, // 可选，边长
            }
          };
          if (!layoutConfig[topoToolVue.layoutType]) {
            layoutConfig = { type: topoToolVue.layoutType };
            this.graph.updateLayout(layoutConfig);
          } else {
            this.graph.updateLayout(layoutConfig[topoToolVue.layoutType]);
          }
          this.graph.setMode('editNode');
          break;
        case "alignType":
          const nodes = this.graph.findAllByState('node', 'selected');
          if (nodes.length < 2) {
            this.$message.warning('请选中至少两个节点');
            return;
          }
          const updateNodes = getAlignType(topoToolVue.alignType, nodes);

          updateNodes.map(item => {
            this.graph.updateItem(item.node, item.model);
          });
          break;
        case "labelColor":
          this.changeLabelColor(topoToolVue.pickerColor);
          break;
        case "bgSet":
          console.log('bgset click',);
          break;
        case "syncSet":
          console.log('syncSet click',);
          break;
        default:
          break;
      }
    },
  },
};
