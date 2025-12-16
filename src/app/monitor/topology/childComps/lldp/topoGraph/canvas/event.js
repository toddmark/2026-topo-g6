import deviceLinkService from "@/api/monitor/deviceLinkService";
import { insertElements } from "@/api/topology";
import { LLDP_STATE } from "../utils/constant";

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
    async handleAddElement(node, options={showSuccess: true}) {
      const model = node.getModel();
      if (!model || !model.resourceId || model.resourceId < 0) {
        return Promise.resolve(false);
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

      try {
        // 调用API添加图元
        const res = await insertElements([elementData]);
        if (res && res.status === 200) {
          if (options.showSuccess) {
            this.$message.success('添加成功');
          }
          delete model.lldpState;
          node.update({
            ...model
          });
          return Promise.resolve(true);
        }
        return Promise.resolve(false);
      } catch (error) {
        this.$message.error('添加失败');
        return Promise.resolve(false);
      }
    },

    // 处理添加LLDP边事件
    async handleAddLine(edge) {
      const model = edge.getModel();
      if (!model || !model._data) {
        return;
      }
      const source = edge.getSource();
      const sourceModel = source.getModel();

      const target = edge.getTarget();
      const targetModel = target.getModel();

      // 如果两端纳管，一端不在图中, 则需要先添加图元，再添加边
      if (sourceModel.resourceId > 0 && targetModel.resourceId > 0) {
        let addElement = null;
        if (sourceModel.lldpState === LLDP_STATE.ADD_DEVICE) {
          addElement = source;
        } else if (targetModel.lldpState === LLDP_STATE.ADD_DEVICE) {
          addElement = target;
        }

        if (addElement) {
          await this.handleAddElement(addElement, {showSuccess: false});
        }
      }

      // 如果只有一端纳管且在图中,另一端未纳管,则直接添加边,节点走拓扑图ws更新逻辑
      deviceLinkService.fastLink([model._data]).then(res => {
        if (res && res.status === 200) {
          this.$message.success('添加成功');
          delete model.lldpState;
          edge.update({
            ...model
          });
        }
      })
    },

    // 节点点击事件处理
    async handleNodeClick(evt) {
      const node = evt.item;
      if (evt.target.get('name').includes('lldp-add')) {
        // 调用封装的添加图元函数
        await this.handleAddElement(node);
      }
    },

    // 边点击事件处理
    async handleEdgeClick(evt) {
      const edge = evt.item;
      if (evt.target.get('name').includes('lldp-add')) {
        // 调用添加LLDP边事件处理函数
        await this.handleAddLine(edge);
      }
    },

  },
};
