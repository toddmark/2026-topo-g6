<template>
  <div>
    <!-- -->
    <div ref="topoContainer" class="graph-container" id="mountNode"></div>
  </div>
</template>

<script>
import G6 from "@antv/g6";

import { getTopology } from "@/api/topology";
import { nodesToG6, edgesToG6, combosToG6 } from "../g6Assets/utils";
import registryTopoNode from "../g6Assets/topoNode";
import registryTopoNodeCard from "../g6Assets/topoNodeCard";
import registryTopoCombo from "../g6Assets/topoCombo";
import registryTopoEdge from "../g6Assets/topoEdge";

export default {
  name: "AlarmReplay",

  data() {
    return {
      name: "",
      topoData: { edges: [], combos: [], nodes: [] },
      graph: null,
    };
  },
  watch: {
    $route(to, from) {
      const { params } = to;
      if (params.id && !this.graph) {
        this.getTopology(params.id);
      }
    },
  },

  mounted() {
    const { params } = this.$route;
    this.getTopology(params.id);
  },

  beforeDestroy() {
    registryTopoNode({}, true);
    registryTopoNodeCard({}, true);
    registryTopoCombo({}, true);
    registryTopoEdge({}, true);
  },

  methods: {
    getTopology(id) {
      getTopology(id).then((res) => {
        const { data } = res;
        const { path, params } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: `${data.label}`,
        });

        this.topoData.edges = edgesToG6(data.lines, data.config, this.graph, {
          AlarmLevel: this.__getTopoAlarmLevel(),
        });
        this.topoData.combos = combosToG6(data.elements, data.config);
        this.topoData.nodes = nodesToG6(data.elements, {
          theme: this.$$theme,
        });
        registryTopoNode({
          labelColor: data.config.labelColor,
          alarmLevel: data.config.alarmLevel,
          ALARMLEVEL: this.__getTopoAlarmLevel(),
          ref: this,
        });
        registryTopoNodeCard({
          labelColor: data.config.labelColor,
          alarmLevel: data.config.alarmLevel,
          ALARMLEVEL: this.__getTopoAlarmLevel(),
          theme: this.$$theme,
          ref: this,
        });
        registryTopoCombo({
          labelColor: data.config.labelColor,
        });
        registryTopoEdge({
          labelColor: data.config.lineTextColor,
          alarmLevel: data.config.alarmLevel,
          ALARMLEVEL: this.__getTopoAlarmLevel(),
          ref: this,
        });
        this.graph = new G6.Graph({
          container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
          width: this.$refs.topoContainer?.clientWidth, // Number，必须，图的宽度
          height: this.$refs.topoContainer?.clientHeight, // Number，必须，图的高度

          modes: {
            default: ["zoom-canvas", "drag-canvas"],
          },
          defaultNode: {
            type: "topo-node",
          },
          defaultEdge: {
            type: "topo-line",
            labelCfg: { refY: 0 },
            style: {
              lineAppendWidth: 16,
              stroke: "#66bc57",
              //   endArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
              //   startArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
            },
          },
          defaultCombo: {
            type: "topo-combo",
            size: [200, 100], // The minimum size of the Combo
            padding: [30, 20, 20, 20],
            style: {
              stroke: "#548fed",
              fill: "#548fed",
              fillOpacity: 0.3,
            },
            labelCfg: {
              refY: 10,
              refX: 10,
              style: {
                fill: "#eee",
              },
              position: "bottom",
            },
            collapsedSubstituteIcon: {
              show: true,
              img: "ops/api/v1/icon/download/topology_group_default",
              width: 72,
              height: 72,
            },
          },
        });

        // 数据初始化
        this.graph.data(this.topoData);
        // 画布渲染
        this.graph.render();
        this.graph.fitView(20);
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.graph-container {
  width: 1000px;
  height: 600px;
}
</style>
