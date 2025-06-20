<template>
  <div>
    <!-- -->
    <div class="widget-item">
      <div class="widget-item-header">
        <div class="title">流量趋势</div>
      </div>
      <div class="widget-item-body">
        <div class="wlan-topo-container" style="width:100%; height: 500px;">
          <div class="wlan-mount-node" id="wlan-topo"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import wlanService from '@/api/monitor/wlanService';
import registryTopoNode from '@/app/monitor/topology/g6Assets/topoNode';
import G6 from "@antv/g6";


export default {
  name: 'HportalWlanTopo',

  data() {
    return {

    };
  },

  mounted() {
    this.init();
  },

  methods: {
    init() {
      registryTopoNode({ labelColor: '#000' });
      // 创建 G6 图实例
      const data = {
        // 点集
        nodes: [
          {
            id: 'node1',
            x: 100,
            y: 200,
          },
          {
            id: 'node2',
            x: 300,
            y: 200,
          },
        ],
        // 边集
        edges: [
          // 表示一条从 node1 节点连接到 node2 节点的边
          {
            source: 'node1',
            target: 'node2',
          },
        ],
      };
      const graph = new G6.Graph({
        container: 'wlan-topo', // 指定图画布的容器 id
        // 画布宽高
        width: '100%',
        height: '100%',
      });
      // 读取数据
      graph.data(data);
      // 渲染图
      graph.render();
    }
  },
};
</script>
