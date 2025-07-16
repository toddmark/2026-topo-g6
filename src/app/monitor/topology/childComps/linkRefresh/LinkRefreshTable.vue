<template>
  <div class="container">
    <hite-button v-permission="[`cmdb:resource:PhysicalLink:add`]"
      :class="mode === 'topo' ? 'batch-link-btn' : 'btn-group'" @click="batchCreateLink"
      :disabled="stateList.length === 0">批量生成链路</hite-button>
    <hite-static-table ref="linkTable" class="link-table" :config="linkTableConfig" :value="stateList">
    </hite-static-table>
  </div>
</template>

<script>
import resourceService from "@/api/cmdb/resourceService";
import { getArray, getObject } from "@/utils/index";

export default {
  props: {
    list: Array,
    resourceIds: Array,
    mode: String,
  },

  data() {
    return {
      stateList: this.list,
      linkTableConfig: {
        selectMode: "multi",
        tableHeight: 700,
        columns: [
          { name: "fromIp", label: "起始IP", width: 120 },
          {
            name: "fromPortName",
            label: "起始端口名称",
            width: 270,
          },
          { name: "toIp", label: "终点IP", width: 120 },
        ],

        // operation: {
        //   width: 80,
        //   actions: [
        //     {
        //       label: "生成链路",
        //       icon: "&#xe6a0",
        //       act: this.createLink,
        //     },
        //   ],
        // },
      },
    };
  },

  methods: {
    createLink(row) {
      this.$hiteConfirm("确认生成链路吗？", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          this.fastLink({ data: [row] }).then((res) => {
            if (res.status === 200) {
              const indexList = getArray(res.data);

              if (indexList.length >= 0) {
                this.$success("操作成功");
                this.refreshTopo();
              } else {
                this.$error("操作失败");
              }
            }
          });
        })
        .catch((err) => { });
    },

    fastLink(params = {}) {
      const { data } = params;
      const queryData = {
        fromId: data[0].fromId,
        data: data.map((item) => {
          const _data = { ...item._data };

          ["fromIndex", "toIndex"].forEach((key) => {
            if (_data[key] != null) {
              _data[key] = Number(_data[key]);
            }
          });

          return _data;
        }),
      };

      return resourceService.fastLink(queryData).then((res) => {
        if (res.status === 200) {
          const indexList = getArray(res.data);
          const deletedIdsMap = new Map(); // store deleted id

          indexList.map((index) => {
            const item = data[index];
            deletedIdsMap.set(item._uuId, true);
          });

          // filter deleted item
          this.stateList = this.stateList.filter(
            (item) => !deletedIdsMap.has(item._uuId)
          );
        }

        return res;
      });
    },

    batchCreateLink() {
      this.$hiteConfirm("确认生成链路吗？", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          const selection = this.$refs.linkTable.getSelection();
          this.fastLink({ data: selection }).then((res) => {
            if (res.status === 200) {
              const indexList = getArray(res.data);
              const total = selection.length;
              const successCount = indexList.length;
              const failCount = total - successCount;
              let message = `操作${total}条数据，成功${successCount}条`;

              if (failCount > 0) {
                message += `，失败${failCount}条`;
              }

              if (successCount > 0) {
                this.refreshTopo();
              }

              this.$success(message);
            }
          });
        })
        .catch((err) => { });
    },

    refreshTopo() {
      // this.$emit("getTopo");
      this.$emit("refreshTopo");
    },
  },
};
</script>

<style lang="scss" scoped>
.batch-link-btn {
  position: absolute;
  right: 10px;
  z-index: 99;
  top: -30px;
}

.btn-group {
  margin: 8px 12px;
}
</style>
