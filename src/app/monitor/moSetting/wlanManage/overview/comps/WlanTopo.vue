<template>
  <div>
    <!-- -->
    <div class="widget-item">
      <div class="widget-item-header">
        <div class="title">WLAN拓扑图</div>
      </div>
      <div class="widget-item-body">
        <div class="wlan-topo-container">
          <div class="wlan-mount-node" ref="topo-canvas" style="width:100%; height: 500px;" id="wlan-topo"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import wlanService from '@/api/monitor/wlanService';
import { getDefaultTopoNodeData } from '@/app/monitor/topology/config.js';
import registryTopoNode from '@/app/monitor/topology/g6Assets/topoNode';
import G6 from "@antv/g6";


export default {
  name: 'HportalWlanTopo',

  data() {
    return {
      graph: null,
      matchingThemeColor: true,
      mode: "widget"
    };
  },

  mounted() {
    this.init();
  },

  methods: {
    init() {
      registryTopoNode({ labelColor: '#000', ref: this });
      wlanService.wlanTopology().then(res => {
        const nodes = [];
        const edges = [];
        if (res.status === 200 && res.data.length > 0) {
          res.data.forEach(item => {
            let apModel = getDefaultTopoNodeData({ nodeParams: { ...item, id: item.ip } });
            apModel.config.resourceInfo.label = item.ip;
            apModel.img = 'meta_network_wirelessAC';
            nodes.push(apModel)
            if (item.apList.length > 0) {
              item.apList.forEach(apItem => {
                let acModel = getDefaultTopoNodeData({ nodeParams: { ...apItem, id: apItem.ip } });
                acModel.config.resourceInfo.label = apItem.ip;
                acModel.img = 'meta_network_wirelessAP';
                nodes.push(acModel)
                edges.push({
                  source: apItem.ip,
                  target: item.ip
                })
              })
            }
          });
        }
        // 创建 G6 图实例
        const data = {
          // 点集
          nodes,
          // 边集
          edges,
        };
        this.graph = new G6.Graph({
          container: 'wlan-topo', // 指定图画布的容器 id
          // 画布宽高
          width: this.$refs['topo-canvas'].clientWidth,
          height: this.$refs['topo-canvas'].clientHeight,
          linkCenter: true,
          modes: {
            default: ['drag-canvas','drag-node', 'zoom-canvas'],
          },
          defaultNode: {
            type: "topo-node",
          },
          defaultEdge: {
            color: "#66bc57",
            lineWidth: 2,
          },
          layout: {
            type: "forceAtlas2",
            preventOverlap: true,
            kr: 500,
            kg: 1,
          }

        });
        // 读取数据
        this.graph.data(data);
        // 渲染图
        this.graph.render();

        this.graph.on("afterrender", () => {
          this.graph.fitView(20);
        })
      });
    }
  },
};
</script>
