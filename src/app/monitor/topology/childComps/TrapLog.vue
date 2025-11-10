<template>
  <div>
    <hite-dialog
      title="事件查看"
      :visible.sync="visible"
      width="1200px"
      @close="closeDialog"
    >
      <div class="dialog-wrapper">
        <hite-main-table
          v-if="visible"
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
          :searchBar="false"
        >
          <template v-slot:row="data">
            <template v-if="data.column.name === 'type'">
              <span v-if="data.row.type === 'alarm'">告警</span>
              <span v-if="data.row.type === 'trap'">Trap</span>
            </template>
          </template>
        </hite-main-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import trapSettingService from '@/api/monitor/trapSettingService.js'
import AlarmLabel from '@/app/components/alarm/label';

export default {
  name: "TrapLog",
  components: {
    AlarmLabel
  },

  props: {},

  data() {
    return {
      tableConfig: {
        selectMode: false,
        propHeight: 600,
        columns: [
          {
            name: "label",
            label: "事件名称",
            width: 525,
          },
          // {
          //   name: "resourceLabel",
          //   label: "资源名称",
          //   width: 150
          // },
          {
            name: "type",
            label: "类型",
            type: "template",
            width: 80,
            widthFixed: true,
          },
          {
            name: "time",
            label: "接收时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
        sort: { column: "time", order: "desc" },
      },
      page: [],
      visible: false,
      resourceId: null
    };
  },
  watch: {
    visible(val) {
      if (val) {
        // 当对话框打开时，加载第一页数据
        // this.$nextTick(() => {
        //   this.loadPage();
        // });
      }
    }
  },

  created() {},

  methods: {
    openDialog(resourceId) {
      this.resourceId = resourceId;
      this.visible = true;
    },
    closeDialog() {
      this.resourceId = null;
      this.visible = false;
      this.tableConfig.pageNum = 1
      this.page = [];
    },
    loadPage(config) {
      if (!this.resourceId) {
        return;
      }

      config = { ...config };
      config.filters = config.filters || [];
      config.filters.push(this.__newFilter({
        column: 'resourceId',
        comparison: 'EQ',
        params: this.resourceId,
        condition: 'and'
      }));
      const params = {...config};
      params.resourceId = this.resourceId;

      trapSettingService
        .getEventByResourceId(params)
        .then((res) => {
          if (res.status == 200) {
            this.page = res.data.rows;
            this.tableConfig.total = res.data.total;
          } else {
            this.$errorTip(res.message);
          }
        });
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 10px 26px 10px 26px;
  ::v-deep .chart-body {
    position: relative;
    min-height: 150px;
  }
}
</style>
