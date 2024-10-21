<template>
  <hite-main-table
    ref="table"
    v-model="config"
    :page="page"
    @load="loadPage"
    :readonly="readonly"
    :immediate="false"
    :ignore="ignore"
    @selectionChange="selectionChange"
  >
  </hite-main-table>
</template>
<script src="./index.js"></script>

<style lang="scss" scoped>
.resource-picker {
  min-height: 32px;
  background: var(--basic-bg-color);

  .clear-input {
    .input-box {
      .el-input-group__append {
        .append-icon {
          cursor: default;

          .open-icon {
            cursor: pointer;
          }
        }
      }
    }
  }
}
</style>
