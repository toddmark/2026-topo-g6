<template>
  <el-popover
    placement="bottom-start"
    trigger="click"
    popper-class="ap-stat-popover"
  >
    <div class="ap-stat-content">
      <ul class="stat-list">
        <li
          v-for="(item, index) in statItems"
          :key="index"
          class="stat-item"
          @click="handleItemClick(item)"
        >
          {{ item.label }}
          <span class="stat-count">{{ item.count }}</span>
        </li>G
      </ul>
    </div>
    <span slot="reference" class="ap-stat-reference">
      <hite-svg-theme icon="#icon-wifi" />
    </span>
  </el-popover>
</template>

<script>
export default {
  name: 'ApStat',
  data() {
    return {
      statItems: [
        { label: '在线AP', count: 0 },
        { label: '离线AP', count: 0 },
        { label: '未知AP', count: 0 }
      ]
    }
  },
  methods: {
    handleItemClick(item) {
      // 处理点击事件
      console.log('Clicked:', item)
      this.$emit('item-click', item)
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

  .stat-list {
    list-style: none;
    padding: 0;
    margin: 0;

    .stat-item {
      padding: 8px 12px;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;

      &:hover {
        background-color: #f5f7fa;
      }

      .stat-count {
        background-color: #ebeef5;
        color: #606266;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 12px;
      }
    }
  }
}

.ap-stat-reference {
  display: inline-block;
}
</style>
