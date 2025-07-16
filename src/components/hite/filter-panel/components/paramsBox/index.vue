<template>
  <div class="params-box" :class="{ 'params-box-readonly': readonly }">
    <template v-if="useParamsSelect">
      <div class="value">
        <!-- 指标项 -->
        <indicator-value
          v-if="data.compareType === INDICATOR_ITEM_VALUE"
          class="indicator-value-cls"
          key="INDICATOR_ITEM_VALUE"
          :data="data"
          :readonly="readonly"
          :columns="columns"
          :columnType="columnType"
          :meta="meta"
        />
        <!-- 资源信息 -->
        <resource-value
          v-else-if="data.compareType === CMDB_VALUE"
          key="CMDB_VALUE"
          class="resource-value-cls"
          :data="data"
          :resourceClass="resourceClass"
          :readonly="readonly"
        />
        <!-- 采集值 -->
        <collected-value
          v-else
          key="SAMPLING_VALUE"
          class="collected-value-cls"
          :data="data"
          :columns="columns"
          :readonly="readonly"
        />
      </div>
      <div class="select" v-if="data.column && !readonly">
        <hite-select
          class="type-select"
          v-model="data.compareType"
          enum="detector_compare_type"
          first
          :disabled="readonly"
          @handle-change="handleTypeChange"
        ></hite-select>
      </div>
    </template>
    <template v-else>
      <!-- 不可选择阈值类型，那么只能选择阈值类型为数值 -->
      <div class="value">
        <collected-value :data="data" :readonly="readonly" />
      </div>
    </template>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.params-box {
  width: 100%;
  display: flex;

  .value {
    flex: 1;
  }

  .select {
    width: 100px;
  }

  &:not(.params-box-readonly) {
    ::v-deep {
      .collected-value-cls {
        & .params:last-child {
          .el-input .el-input__inner {
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
          }
        }
      }
    }

    .indicator-value-cls,
    .resource-value-cls {
      ::v-deep {
        .el-input .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
    }

    .type-select {
      ::v-deep {
        .el-input .el-input__inner {
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
          border-left-color: transparent;
          &:hover,
          &:focus {
            border-left-color: var(--select-el-input__inner-focus-border);
          }
        }
      }
    }
  }
}
</style>
