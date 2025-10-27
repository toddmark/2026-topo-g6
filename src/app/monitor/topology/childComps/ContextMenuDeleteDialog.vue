<template>
  <hite-dialog title="删除" :visible="visible" width="500px" top="40vh">
    <!-- -->
    <div class="content">
      <div class="icon-line">
        <svg-icon class="icon-left" icon-class="a-Group2894"></svg-icon>
        <span class="info"> 是否确认删除？ </span>
      </div>
      <p v-if="isResource" class="tip">
        <hite-checkbox v-model="checkDeleteResource" class="tip-checkbox" />
        <span class="tip-p">
          同时删除资源
        </span>
        <div v-if="checkDeleteResource" class="bottom-tip">
          <i class="el-icon-info" style="color: #4297ec;"></i>&ensp;彻底删除所选资源且相关的实时告警会自动恢复
        </div>
      </p>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="cancel">取消</hite-button>
      <hite-button @click="confirm">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import resourceService from "@/api/cmdb/resourceService";

export default {
  name: 'DeleteDialog',
  props: {
    topoRef: {
      type: Object,
      default: null,
    }
  },
  data() {
    return {
      visible: false,
      checkDeleteResource: false,
      type: "",
      isResource: true,
      deleteItems: [],
      deleteGroup: [],
      singleModel: null,
    };
  },

  mounted() {

  },

  methods: {
    init() {
      this.checkDeleteResource = false;
      this.type = "";
      this.isResource = true;
      this.deleteItems = [];
      this.deleteGroup = [];
      this.singleModel = null;
    },
    virtualNodeDelete(event) {
      this.visible = true;
      this.type = 'virtual-node';
      this.isResource = false;
    },
    resourceDelete({ deleteGroup, deleteItems }) {
      console.log(`☢️ ~ resourceDelete ~ deleteGroup, deleteItems:`, deleteGroup, deleteItems)
      this.visible = true;
      this.type = 'resource-node-delete';
      this.deleteItems = deleteItems;
      this.deleteGroup = deleteGroup;

      // 单个链路删除，且是资源的，直接默认删除资源
      if (deleteItems.length === 1) {
        const edge = deleteItems[0];
        if (edge.getType() === 'edge') {
          if (edge.getModel().resourceId) {
            this.checkDeleteResource = true;
            this.isResource = false;
          }
        }
      }
    },
    singleNodeDelete(model) {
      this.visible = true;
      this.isResource = model.resourceId ? true : false;
      this.type = 'single-node-delete';
      this.singleModel = model;
    },
    onlyDeleteTopoNode() {
      this.topoRef.delete({
        sourceType: 'component',
        callback: () => {
          this.topoRef.save(() => { });
          if (this.topoRef.$refs.topoTool) {
            this.topoRef.$refs.topoTool.activeType = '';
          }
          if (this.topoRef.$refs.rightAttrBox) {
            this.topoRef.$refs.rightAttrBox.drawer = false;
          }
        }
      });
    },
    deleteResourceService(resourceId = '') {
      resourceService.deletesByTopology(resourceId).then(res => {
        if (res.status == 200) {
          this.topoRef.$deleteInfo(res.data);
          this.deleteItems.forEach(item => {
            this.topoRef.graph.removeItem(item);
          })
          if (this.singleModel) {
            const item = this.topoRef.graph.findById(this.singleModel.id);
            this.topoRef.graph.removeItem(item);
          }
          this.topoRef.graph.emit('aftercreateedge')
        } else {
          this.topoRef.$error("删除失败", res);
        }
      })
    },
    confirm() {
      if (this.type === 'virtual-node') {
        this.onlyDeleteTopoNode();
      }

      if (this.type === 'resource-node-delete') {
        if (this.checkDeleteResource) {
          this.deleteResourceService(this.deleteGroup.join(','))
        } else {
          this.onlyDeleteTopoNode();
        }
      }

      if (this.type === 'single-node-delete') {
        // todo 处理单个图元的删除
        if (this.checkDeleteResource) {
          // 勾选删除
          this.deleteResourceService(this.singleModel.resourceId.toString())
        } else {
          // 不勾选删除，则删除图元
          this.onlyDeleteTopoNode();
        }
        this.singleModel = null;
      }

      this.visible = false;
    },
    cancel() {
      this.visible = false;
      this.init();
    },
    show() {
      this.visible = true;
    }
  },
};
</script>
<style lang="scss" scoped>
.content {
  padding: 20px 40px;
  font-size: 16px;
  color: var(--basic-font-color);

  .icon-line {
    display: flex;
  }

  .icon-left {
    margin-right: 10px;
    width: 30px;
    height: 30px;
  }

  .info {
    line-height: 30px;
  }

  .tip {
    margin-top: 5px;
    margin-left: 40px;
    display: flex;
  }

  .tip-checkbox {
    ::v-deep .el-checkbox__inner {
      zoom: 1.5;
    }
  }

  .tip-p {
    display: inline-block;
    margin-left: 10px;
    width: 290px;
  }

  .bottom-tip {
    margin-top: 6px;
    margin-left: 40px;
    background: rgba(20, 137, 244, 0.10);
    padding: 2px;
    width: 380px;
    padding-left: 10px;
  }
}
</style>
