<template>
  <div class="alarm-timeline">
    <div class="alarm-level-filter-container">
      <alarm-level-filter
        v-if="list.length > 0 && alarmLevelOptions.length > 0"
        v-model="checkedAlarmLevels"
        :options="alarmLevelOptions"
        @change="handleAlarmLevelChange"
      />
    </div>
    <div class="main-list-container">
      <hite-main-list
        :list="pageList"
        :currentPage.sync="pageConfig.pageNum"
        :pageSize="pageConfig.pageSize"
        :total="pageConfig.total"
        @load="loadTimelinePage"
      >
        <template #default="{ item }">
          <div class="card-container" :key="item.id">
            <perf-card
              v-if="item.alarmType === 'perf'"
              :data="item"
            ></perf-card>
            <trap-card
              v-else-if="item.alarmType === 'trap'"
              :data="item"
            ></trap-card>
            <syslog-card
              v-else-if="item.alarmType === 'syslog'"
              :data="item"
            ></syslog-card>
            <ip-card v-else-if="item.alarmType === 'ip'" :data="item"></ip-card>
          </div>
        </template>
      </hite-main-list>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alarm-timeline {
  height: 100%;
  display: flex;
  flex-direction: column;
  .alarm-level-filter-container {
    border-bottom: 1px solid var(--basic-border-color);
  }
  .main-list-container {
    flex: 1;
    overflow: hidden;
  }
}
.card-container {
  &:first-child {
    ::v-deep {
      .card {
        padding-top: 24px;
        .alarm-level-icon {
          top: 24px;
        }
      }
    }
  }
}
</style>
