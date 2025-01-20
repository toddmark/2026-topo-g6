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
    <div class="dialog-wrapper link-refresh-content" v-loading="loading">
      <LinkRefreshTableVue
        v-if="!isTopoMode()"
        :list="linkTable"
        :resourceIds="resourceIds"
        @getTopo="getTopo"
      />
      <hite-dialog
        v-if="isTopoMode()"
        title="链路列表"
        :visible.sync="drawer.visible"
        :append-to-body="true"
        size="70%"
      >
        <div class="drawer-container">
          <LinkRefreshTableVue
            :list="linkTable"
            :resourceIds="resourceIds"
            @getTopo="getTopo"
          />
        </div>
      </hite-dialog>
      <TopoBox
        v-if="!loading && isTopoMode()"
        ref="topoBox"
        :data="topo.data"
        :initParams="topo.initParams"
        :layoutMap="topo.layoutMap"
        @afterFirstLayout="afterFirstLayout"
      />
      <err-notice ref="errNotice"></err-notice>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button v-if="isTopoMode()" type="default" @click="showDrawer"
        >链路列表</hite-button
      >
      <hite-button type="default" @click="closeDialog">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import errNotice from "@/app/home/components/err-notice/index.vue";
import TopoBox from "@/app/components/topoBox/index.vue";
import { queryTopoPeek } from "@/app/monitor/ipManagement/subnetManagement/components/subnetCList/utils/request";
import { getLayoutMap } from "../../mainTopo/utils/config";
import LinkRefreshTableVue from "./LinkRefreshTable.vue";
import deviceLinkService from "@/api/monitor/deviceLinkService";
import utils from "@/utils/utils";
import { formatEdgeColor } from "../../g6Assets/utils";
const { uuid } = utils;

const edgesToG6 = (edges, AlarmLevel) => {
  return edges.map((edge) => {
    edge._data = { ...edge };
    edge.source = edge.fromId ? `${edge.fromId}` : `${edge.fromIp}`;
    edge.target = edge.toId ? `${edge.toId}` : `${edge.toIp}`;

    edge._uuId = uuid();
    edge._id = edge.id;
    edge.style = edge.style || {};
    const colorStyle = formatEdgeColor(edge, { AlarmLevel });
    // if(edge.id) {
    //   edge.id = edge.id.toString();
    // }

    edge.style = {
      ...colorStyle,
      lineWidth: 1,
    };

    edge._label = edge.label;
    edge.label = "";

    edge.showPortName = true;

    return edge;
  });
};

const nodesToG6 = (nodes) => {
  return nodes.map((node) => {
    node.type = "topo-node";
    node._id = node.id; // 保存原始id

    node.id = node.id ? `${node.id}` : node.ip; // G6使用id作为target和source的值，而link的source和target的值为ip值

    node._label = node.label; // 保存原始label
    node.label = node.ip || node._label; // 使用ip作为label

    return node;
  });
};

export default {
  name: "LinkRefresh",
  props: {
    mode: {
      default: "topo",
      type: String,
    },
  },
  components: {
    TopoBox,
    LinkRefreshTableVue,
    errNotice,
  },

  data() {
    return {
      loading: false,
      visible: false,
      resourceIds: ["5"],
      alarmLevel: this.__getTopoAlarmLevel(),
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
      drawer: {
        visible: false,
      },
      linkTable: [],
    };
  },

  methods: {
    isTopoMode() {
      return this.mode === "topo";
    },
    showDialog(resourceIds) {
      this.visible = true;
      this.resourceIds = resourceIds;
      this.getTopo();
    },

    closeDialog() {
      this.visible = false;
      this.$emit("refreshTopo")
    },

    async getTopo() {
      this.loading = true;
      const stringIds = this.resourceIds.join(",");
      deviceLinkService.deviceLink(stringIds).then(async (res) => {
        let data = {
          nodeList: [],
          linkList: [],
        };
        const nodeListIds = data.nodeList.map((item) => item.id);
        const linkListIds = data.linkList.map((item) => item.id);
        if (res.data) {
          Object.keys(res.data).forEach((itemId) => {
            const nodeList = res.data[itemId].nodeList;
            nodeList.forEach((item) => {
              if (!item.id || !nodeListIds.includes(item.id)) {
                data.nodeList.push(item);
              }
            });
            const linkList = res.data[itemId].linkList;
            linkList.forEach((item) => {
              if (!item.id || !linkListIds.includes(item.id)) {
                data.linkList.push({ ...item });
              }
            });
          });

          const { nodeList, linkList } = await queryTopoPeek(data, this);
          this.topo.layoutMap = getLayoutMap();
          this.topo.data = {
            nodes: nodesToG6(nodeList),
            edges: edgesToG6(linkList, this.alarmLevel),
          };
          console.log('this',this.topo.data);

          this.getLinkTalble();
        } else {
          this.topo.data = {
            nodes: [],
            edges: [],
          };
          this.$refs.errNotice.open("拓扑图暂无数据");
        }

        this.loading = false;
      });
    },

    afterFirstLayout() {
      // console.log("graph loaded");
    },

    showDrawer() {
      this.drawer.visible = true;
    },

    getLinkTalble() {
      this.linkTable = this.topo.data.edges.filter(
        (edge) => edge.id == undefined
      );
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
.drawer-container {
  height: 80%;
}

.link-refresh-content {
  position: relative;
}
</style>
