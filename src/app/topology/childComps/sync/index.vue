<template>
  <hite-dialog title="同步" :visible.sync="visible" width="1300px" height="80%">
    <div class="dialog-content">
      <div class="sync-table">
        <div class="sync-body">
          <div class="body-title">待选同步资源</div>
          <div class="right-table">
            <hite-static-table :config="resourceTableConfig" :value="resources">
            </hite-static-table>
          </div>
        </div>
      </div>
      <div class="sync-middle" @click="addSync">
      </div>
      <div class="sync-table">
        <div class="sync-body">
          <div class="body-title">已选资源</div>
          <!-- <div class="del-div">
            <hite-button type="primary" @click="deletes">删除</hite-button>
          </div> -->
          <div class="right-table">
            <hite-static-table ref="selResourceTable" :config="syncTableConfig" :value="syncResources">
            </hite-static-table>
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="closeSync">取消</hite-button>
      <hite-button type="primary" @click="confirmSync">同步</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import { getDiff } from "@/api/topology/index.js";
export default {
  components: {
  },
  props: {
    id: {

    }
  },
  data() {
    return {
      data: null,
      visible: false,
      resourceTableConfig: {
        selectMode: "multi",
        columns: [
          { name: "label", label: "资源名称", width: 120 },
          { name: "metaClass", label: "资源类型", type: "meta", width: 80 },
          { name: "ip", label: "IP地址", type: 'ip', width: 100 },
          { name: "description", label: "描述", width: 120 }
        ],
        sort: { column: 'updateTime', order: 'desc' },
      },
      resources: [],
      syncTableConfig: {
        selectMode: "multi",
        columns: [
          { name: "label", label: "资源名称", width: 120 },
          { name: "metaClass", label: "资源类型", type: "meta", width: 80 },
          { name: "ip", label: "IP地址", type: 'ip', width: 100 },
          { name: "description", label: "描述", width: 120 }
        ],
        sort: { column: 'updateTime', order: 'desc' },
      },
      syncResources: []
    };
  },
  created() {
  },
  watch: {
    visible(val) {
      if (val) {
        this.loadSync();
      }
    }
  },
  methods: {
    loadSync() {
      getDiff(this.id).then(res => {
        if (res.status == 200) {
          this.resources = res.data;
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    addSync() { },
    deletes() { },
    confirmSync() {
      this.value = this.data;
      this.closeSync();
    },
    closeSync() {
      this.visible = false;
      this.data = null;
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-content {
  height: 557px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .sync-left,
  .sync-table {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .sync-table {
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

    .del-div {
      padding: 5px 11px 5px 11px;
      border: 1px solid var(--static-table-wrapper-border-color);
      border-bottom: 0 none;
    }
  }

  .sync-middle {
    width: 40px;
    height: 36px;
    background: #147BF4;
    border-radius: 4px 4px 4px 4px;
    margin-left: 24px;
    margin-right: 24px;
    cursor: pointer;
    text-align: center;

    &::before {
      content: '>';
      color: rgba(255, 255, 255, 0.96);
      font-size: 14px;
      line-height: 36px;
      text-align: center;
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

        ;
      }
    }

  }
}</style>
