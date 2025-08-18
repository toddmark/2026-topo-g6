<template>
  <hite-dialog title="删除" :visible="visible" width="500px" top="40vh">
    <!-- -->
    <div class="content">
      <div class="icon-line">
        <svg-icon class="icon-left" icon-class="a-Group2894"></svg-icon>
        <span class="info"> 是否确认删除所选图元？ </span>
      </div>
      <p v-if="isResource" class="tip">
        <hite-checkbox v-model="checkDeleteResource" class="tip-checkbox" />
        <span class="tip-p">
          同时彻底删除资源（从系统中彻底删除所选资源且相关的实时告警会自动恢复）
        </span>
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
    virtualNodeDelete() {
      this.visible = true;
      this.type = 'virtual-node';
      this.isResource = false;
    },
    resourceDelete({ deleteGroup, deleteItems }) {
      this.visible = true;
      this.type = 'resource-node-delete';
      this.deleteItems = deleteItems;
      this.deleteGroup = deleteGroup;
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
          this.topoRef.save(() => {});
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
          if(this.singleModel) {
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
          this.deleteItems.forEach(item => {
            // deleteItems 既有图元也有链路，如果先删除了图元，就需要判断链路是否被销毁
            if (!item.destroyed) {
              this.topoRef.graph.removeItem(item);
            }
          });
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
}
</style>
