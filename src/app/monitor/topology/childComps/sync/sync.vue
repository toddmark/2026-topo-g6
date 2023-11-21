<template>
  <hite-dialog title="同步" :visible.sync="visible" width="1300px" height="80%">
    <div class="dialog-content">
      <div class="sync-table">
        <div class="sync-body">
          <div class="body-title">待选同步资源 {{ resources.length }} 条</div>
          <div class="right-table">
            <hite-static-table
              ref="left"
              :config="resourceTableConfig"
              :value="resources"
              :max-height="500"
            >
            </hite-static-table>
          </div>
        </div>
      </div>

      <div class="sync-buttons">
        <hite-button type="primary" @click="addSync">&gt;</hite-button>
        <hite-button
          style="margin-left: 0px; margin-top: 20px"
          type="primary"
          @click="deletes"
          >&lt;</hite-button
        >
      </div>
      <div class="sync-table">
        <div class="sync-body">
          <div class="body-title">已选资源 {{ syncResources.length }} 条</div>
          <div class="right-table">
            <hite-static-table
              ref="right"
              :config="syncTableConfig"
              :value="syncResources"
            >
            </hite-static-table>
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="closeSync">取消</hite-button>
      <hite-button
        type="primary"
        :disabled="syncResources.length == 0"
        @click="confirmSync"
        >同步</hite-button
      >
    </div>
  </hite-dialog>
</template>

<script>
import { getDiff } from "@/api/topology/index.js";
import { edgesToG6, nodesToG6 } from "../../g6Assets/utils";
export default {
  components: {},
  props: {
    id: {},
    topoKit: Object,
  },
  data() {
    return {
      // data: null,
      visible: false,
      resourceTableConfig: {
        selectMode: "multi",
        columns: [
          { name: "label", label: "资源名称", width: 120 },
          { name: "metaClass", label: "资源类型", type: "meta", width: 80 },
          { name: "ip", label: "IP地址", type: "ip", width: 100 },
          { name: "description", label: "描述", width: 120 },
        ],
        sort: { column: "updateTime", order: "desc" },
        height: 480,
      },
      resources: [],
      links: [],
      syncTableConfig: {
        selectMode: "multi",
        columns: [
          { name: "label", label: "资源名称", width: 120 },
          { name: "metaClass", label: "资源类型", type: "meta", width: 80 },
          { name: "ip", label: "IP地址", type: "ip", width: 100 },
          { name: "description", label: "描述", width: 120 },
        ],
        sort: { column: "updateTime", order: "desc" },
        height: 480,
      },
      syncResources: [],
      syncSet: {},
    };
  },
  created() {},
  mounted() {},
  updated() {
    // /**
    //  * @params graph: 拓扑图对象;
    //  * @params sncSet: 同步设置的表单数据;
    //  */
    // const { graph, syncSet } = this.topoKit;
    // console.log("🚀 ~ updated ~ graph, syncSet:", graph, syncSet);
    // // 获取拓扑图现有数据
    // const { nodes, edges } = graph.save();
    // console.log("🚀 ~ updated ~ nodes:", nodes)
    // // 渲染指定数据
    // graph.changeData({ nodes });
    // http://192.168.7.25:8082/swagger-ui.html#/02_%E7%9B%91%E6%8E%A7%E4%B8%AD%E5%BF%83--%E6%8B%93%E6%89%91%E5%9B%BE/saveUsingPOST
    // 服务端节点 elements 数据转 G6 渲染数据 nodesToG6
    /**
     *  serverNode: Array<element>;
     *  const nodes = nodesToG6(serverNode);
     *
     */
    // 服务端链路 lines 数据转 G6 渲染数据 edgesToG6
    /**
     *  serverEdge: Array<line>;
     *  const edges = edgesToG6(serverEdge);
     */
    // graph.changeData({nodes, edges})
  },
  watch: {
    visible(val) {
      if (val) {
        this.loadSync();
      }
    },
  },
  methods: {
    loadSync() {
      const { graph, syncSet } = this.topoKit;
      this.syncSet = syncSet;
      this.resources.splice(0, this.resources.length);
      let { nodes, edges } = graph.save();
      let ids = [];
      for (let node of nodes) {
        if (node.resourceId != null) {
          ids.push(node.resourceId);
        }
      }
      getDiff(this.id, this.syncSet.syncRule, ids).then((res) => {
        if (res.status == 200) {
          if (res.data != null && res.data.resourceList != null) {
            this.resources = res.data.resourceList;
            this.links = res.data.lineList;
          }
        } else {
          this.$error("读取失败", res);
        }
      });
    },
    addSync() {
      let selection = this.$refs.left.getSelection();
      if (selection.length > 0) {
        let ids = [];
        for (let s of selection) {
          this.syncResources.push(s);
          ids.push(s.id);
        }

        for (let id of ids) {
          let d = null;
          for (let i = 0; i < this.resources.length; i++) {
            let r = this.resources[i];
            if (r.id == id) {
              d = i;
              break;
            }
          }
          if (d != null) {
            this.resources.splice(d, 1);
          }
        }
      }
    },
    deletes() {
      let selection = this.$refs.right.getSelection();
      if (selection.length > 0) {
        let ids = [];
        for (let s of selection) {
          this.resources.push(s);
          ids.push(s.id);
        }

        for (let id of ids) {
          let d = null;
          for (let i = 0; i < this.syncResources.length; i++) {
            let r = this.syncResources[i];
            if (r.id == id) {
              d = i;
              break;
            }
          }
          if (d != null) {
            this.syncResources.splice(d, 1);
          }
        }
      }
    },
    confirmSync() {
      const { graph, syncSet, topoConfig } = this.topoKit;
      let { nodes, edges } = graph.save();
      let x = 0;
      let y = 0;

      let syncNodes = [];
      for (let i = 0; i < this.syncResources.length; i++) {
        let resource = this.syncResources[i];
        x += 200;
        if (i % 10 == 0) {
          y += 150;
          x = 200;
        }
        let id = this.randomName();
        let node = {
          id: `temp_${id}`,
          config: {
            nodeType: "topo-node",
            tipInfo: [],
            contextMenuInfo: [],
            performance: {},
            isSubgraph: false,
          },
          height: 50,
          img: this.__getResourceIcon(resource),
          label: resource.label,
          // name: resource.name,
          parentId: 0,
          resourceClass: resource.metaClass,
          resourceId: resource.id,
          resourceType: "2",
          style: {},
          tempId: id,
          type: "node",
          width: 50,
          x: x,
          y: y,
        };
        syncNodes.push(node);
      }
      const nodesG6 = nodesToG6(syncNodes);
      nodes = nodes.concat(nodesG6);

      let nodeMap = {};
      for (let nd of nodes) {
        if (nd.resourceId != null) {
          nodeMap[nd.resourceId] = nd;
        }
      }
      let edgeMap = {};
      if (edges.length != 0) {
        for (let ed of edges) {
          if (ed.resourceId != null) {
            edgeMap[ed.resourceId] = ed;
          }
        }
      }

      let syncEdges = [];

      if (syncSet.syncLine && this.links.length > 0) {
        for (let link of this.links) {
          if (link.fromId == null || link.toId == null) {
            continue;
          }
          if (nodeMap[link.fromId] == null || nodeMap[link.toId] == null) {
            continue;
          }
          if (edgeMap[link.id] != null) {
            continue;
          }
          let lid = this.randomName();
          let edge = {
            id: `temp_${lid}`,
            config: {},
            label: link.label,
            parentId: 0,
            resourceClass: link.metaClass,
            resourceId: link.id,
            style: {},
            tempId: lid,
            type: "1",
            labelColor: "#eee",
            fromId: nodeMap[link.fromId].id,
            toId: nodeMap[link.toId].id,
            fromResourceId: link.fromId,
            toResourceId: link.toId,
          };
          syncEdges.push(edge);
        }
      }
      const edgesG6 = edgesToG6(syncEdges, topoConfig);
      edges = edges.concat(edgesG6);

      graph.changeData({ nodes, edges });

      this.$emit("add");
      this.closeSync();
    },
    closeSync() {
      this.visible = false;
      this.syncResources.splice(0, this.syncResources.length);
    },
  },
  computed: {},
};
</script>

<style lang="scss" scoped>
.dialog-content {
  height: 557px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .sync-buttons {
    width: 40px;
    height: 36px;
    border-radius: 4px 4px 4px 4px;
    margin-left: 24px;
    margin-right: 24px;
    margin-top: 24px;
    cursor: pointer;
    text-align: center;
  }

  .sync-table {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .right-table {
      border: 1px solid var(--static-table-wrapper-border-color);
      flex: 1;
      overflow: hidden;
    }
  }

  .sync-body {
    padding-top: 8px;
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .body-title {
      height: 36px;
      border: 1px solid var(--static-table-wrapper-border-color);
      border-bottom: 0 none;
      padding-left: 12px;
      padding-right: 12px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 36px;
    }
  }

  .main-table-container {
    flex: 1;
    overflow: auto;
    border: 0 none;

    ::v-deep {
      .btn-group {
        margin: 0;
        padding: 5px 11px 5px 11px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;
      }

      .input-with-select {
        width: 360px;
      }

      .table-content {
        border: 1px solid var(--static-table-wrapper-border-color);
        overflow-x: hidden;
      }
    }
  }

  ::v-deep .static-table-container {
    .table-wrapper {
      margin-right: -1px;

      .static-table-wrapper {
        border: 0 none;

        &::after {
          width: 0;
          height: 0;
          display: none;
        }
      }
    }
  }
}
</style>
