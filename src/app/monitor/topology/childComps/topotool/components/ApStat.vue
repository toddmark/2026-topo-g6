<template>
  <el-popover
    placement="bottom-start"
    trigger="click"
    popper-class="ap-stat-popover"
    @show="fetchData"
  >
    <div class="ap-stat-content">
      <hite-static-table
        :config="tableConfig"
        :value="tableData"
        :max-height="300"
      >
      </hite-static-table>
    </div>
    <span slot="reference" class="ap-stat-reference">
      <hite-svg-theme icon="#icon-a-Group119691" />
    </span>
  </el-popover>
</template>

<script>
import { getUnAssociationList } from '@/api/topology';

export default {
  name: 'ApStat',
  data() {
    return {
      tableData: [],
      tableConfig: {
        selectMode: 'null',
        propHeight: "300px",
        columns: [
          {
            name: 'resourceLabel',
            label: '资源名称',
            width: 220,
            widthFix: true
          },
          {
            name: 'ip',
            label: '管理IP',
            width: 150,
            widthFix: true
          }
        ]
      }
    }
  },
  methods: {
    fetchData() {
      // 调用getUnAssociationList接口获取未关联元素列表数据
      getUnAssociationList().then(response => {
        if (response.status === 200) {
          this.tableData = response.data || [];
        }
      }).catch(error => {
        console.error('获取未关联元素列表失败:', error);
        this.tableData = [];
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.ap-stat-popover {
  padding: 0 !important;
}

.ap-stat-content {
  padding: 10px;
  height: 300px;
}

.ap-stat-reference {
  display: inline-block;
  width: 26px;
  height: 26px;
}
</style>
