<template>
  <div class="ip-table">
    <div class="recent-status">
      <div class="title">
        最近状态<span class="ip">{{ currentIp }}</span>
      </div>
      <div class="properties">
        <div v-for="prop in properties" :key="prop.key" class="property">
          <div class="label">{{ prop.label }}：</div>
          <hite-placeholder :value="statusData[prop.key]" use-default-slot>
            <div v-if="prop.type === 'enum'" class="value">
              <hite-enum
                :value="statusData[prop.key]"
                :enum="prop.enum"
                :options="prop.options"
              ></hite-enum>
            </div>
            <div v-else class="value">{{ statusData[prop.key] }}</div>
          </hite-placeholder>
        </div>
      </div>
    </div>
    <div class="table-container">
      <hite-static-table ref="table" :value="list" :config="tableConfig">
        <template v-slot:row="scope">
          <span v-if="scope.column.name === 'state'">
            <hite-cell-tooltip
              :class="getStatusColor(scope.row.state)"
              :value="getStatusText(scope.row.state)"
            />
          </span>
        </template>
      </hite-static-table>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.recent-status {
  display: flex;
  justify-content: space-between;
  padding: 7px 16px;
  border: 1px solid var(--header-row-class-name-border-color);
  border-bottom: none;
  .title {
    font-weight: 600;
    font-size: 14px;
    color: var(--basic-font-color);
    .ip {
      font-weight: 400;
    }
  }
  .properties {
    display: flex;
    .property {
      display: flex;
      margin-left: 24px;
      color: var(--basic-font-color);
    }
  }
}

.unknown-column {
  color: #979797;
}
</style>
