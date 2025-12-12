import deviceLinkService from "@/api/monitor/deviceLinkService";
import { insertElement } from "@/api/topology";

// 拓扑图事件处理mixin
export default {
  methods: {
    // 初始化事件监听
    initEventListeners() {
      if (!this.lldpGraph) return;

      this.lldpGraph.on("afteranimate", (evt) => {
        this.lldpGraph.fitView(20, false, true);
      });

      // 节点点击事件
      this.lldpGraph.on('node:click', (evt) => {
        this.handleNodeClick(evt);
      });

      // 边点击事件
      this.lldpGraph.on('edge:click', (evt) => {
        this.handleEdgeClick(evt);
      });
    },

    // 处理添加图元业务
    handleAddElement(model) {
      if (!model || !model.resourceId || model.resourceId < 0) {
        return;
      }

      // 准备添加图元的数据
      const elementData = {
        ...model,
        topologyId: this.topologyId,
        resourceClass: model.metaClass
      };

      // 删除可能存在的id属性
      if (elementData.hasOwnProperty('id')) {
        delete elementData.id;
      }

      // 调用API添加图元
      insertElement(elementData).then(res => {
        if (res && res.status === 200) {
          this.$message.success('添加成功');
        }
      });
    },

    // 处理添加LLDP边事件
    handleAddLine(model) {
      if (!model || !model._data) {
        return;
      }
      deviceLinkService.fastLink({links: [model._data]}).then(res => {
        if (res && res.status === 200) {
          this.$message.success('添加成功');
        }
      })
    },

    // 节点点击事件处理
    handleNodeClick(evt) {
      const node = evt.item;
      const model = node.getModel();
      if (evt.target.get('name').includes('lldp-add')) {
        // 调用封装的添加图元函数
        this.handleAddElement(model);
      }
    },

    // 边点击事件处理
    handleEdgeClick(evt) {
      const edge = evt.item;
      const model = edge.getModel();
      if (evt.target.get('name').includes('lldp-add')) {
        // 调用添加LLDP边事件处理函数
        this.handleAddLine(model);
      }
    },

  },
};
