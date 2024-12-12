<template>
  <hite-dialog
    title="链路识别"
    :visible.sync="visible"
    width="80%"
    top="10vh"
    @close="closeDialog"
    :loading="true"
    class="link-refresh-dialog"
  >
    <div class="dialog-wrapper">
      <TopoBox
        v-if="!loading"
        ref="topoBox"
        :data="topo.data"
        :initParams="topo.initParams"
        :layoutMap="topo.layoutMap"
        @afterFirstLayout="afterFirstLayout"
      />
    </div>
  </hite-dialog>
</template>

<script>
import TopoBox from "@/app/components/topoBox/index.vue";
import { queryUpLinkTopology } from "@/app/monitor/ipManagement/subnetManagement/components/subnetCList/utils/request";
import { getLayoutMap } from "../../mainTopo/utils/config";
// queryUpLinkTopology
const edgesToG6 = (edges) => {
  return edges.map((edge) => {
    edge.source = edge.fromIp == null ? `${edge.fromId}` : edge.fromIp; // 优先使用fromIp，fromId兜底
    edge.target = edge.toIp == null ? `${edge.toId}` : edge.toIp; // 优先使用toIp，toId兜底

    edge._label = edge.label;
    edge.label = "";

    return edge;
  });
};

const nodesToG6 = (nodes) => {
  return nodes.map((node) => {
    node.type = "topo-node";
    node._id = node.id; // 保存原始id

    node.id = node.ip == null ? `${node.id}` : node.ip; // G6使用id作为target和source的值，而link的source和target的值为ip值

    node._label = node.label; // 保存原始label
    node.label = node.ip || node._label; // 使用ip作为label

    return node;
  });
};

export default {
  name: "LinkRefresh",
  components: {
    TopoBox,
  },

  data() {
    return {
      loading: false,
      visible: false,
      topo: {
        data: {},
        initParams: {
          layout: {
            type: "dagre",
            rankdir: "TB",
            nodesep: 25,
            ranksep: 30,
            nodeSize: 50,
            workerEnabled: true,
            workerScriptURL: `${location.origin}/static/js/antv.layout.min.js`,
          },
          fitView: true,
          fitViewPadding: 20,
        },
        layoutMap: {},
      },
    };
  },

  methods: {
    showDialog(model) {
      this.visible = true;
      this.getTopo();
    },

    confirmDialog() {},
    closeDialog() {
      this.visible = false;
    },

    async getTopo() {
      this.loading = true;
      const { nodeList, linkList, res, message } = await queryUpLinkTopology(
        {
          ip: "192.168.200.1",
          resourceId: 5,
          metaClass: "3onedata",
          linkIp: "192.168.200.2;192.168.200.2",
          linkPort: "xe1/27;xe1/28",
          linkPortIndex: "27;28",
        },
        this
      );

      this.topo.layoutMap = getLayoutMap();
      this.topo.data = {
        edges: edgesToG6(linkList),
        nodes: nodesToG6(nodeList),
      };

      this.loading = false;
    },

    afterFirstLayout() {
      console.log("graph loaded");
    },
  },
};
</script>

<style lang="scss" scoped>
.link-refresh-dialog {
  ::v-deep {
    .el-dialog {
      height: 86vh;
      display: flex;
      flex-direction: column;
      .el-dialog__header {
        min-height: 36px;
      }
      .el-dialog__body {
        flex: 1;
        .dialog-wrapper {
          height: 100%;
          padding: 0;
        }
      }
    }
  }
}
</style>
