<template>
  <div class="oid-select">
    <div class="oid-wrapper">
      <div class="oid-search-wrapper">
        <hite-input
          v-if="isShowOidLabel"
          class="oid-label-ipt"
          :value="oidLabel"
          readonly
        />
        <hite-autocomplete
          v-else
          class="oid-autocomplete"
          v-model="innerValue"
          :fetch-suggestions="querySearch"
          placeholder="请输入内容"
          @select="handleSelect"
        ></hite-autocomplete>
      </div>

      <div v-if="!inputDisabled" class="append-input">
        <div class="button-item" @click="toggleShowOidLabel" :title="btnTip">
          <hite-button
            class="button-item-btn"
            :icon="btnIcon"
            :disabled="btnDisabled"
            :label="btnTip"
          >
          </hite-button>
        </div>
        <div class="button-item" @click="openMibDialog" title="选择OID">
          <hite-button
            class="button-item-btn"
            icon="&#xe693;"
            label="选择OID"
          ></hite-button>
        </div>
      </div>
    </div>

    <mib-dialog
      v-if="mibDialogConfig.visible"
      :visible="mibDialogConfig.visible"
      @confirm="selectMib"
      @close="closeMibDialog"
    ></mib-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.oid-select {
  .oid-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;
  }
  .oid-search-wrapper {
    flex: 1;
    .oid-autocomplete {
      width: 100%;
      ::v-deep {
        .el-input {
          .el-input__inner {
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
          }
        }
      }
    }

    .oid-label-ipt {
      width: 100%;
      ::v-deep {
        .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
    }
  }
  .append-input {
    display: flex;
    align-items: center;
    user-select: none;
    height: 32px;
    .button-item {
      width: 32px;
      height: 100%;
      cursor: pointer;
      text-align: center;
      border-top: 1px solid var(--input__inner-disabled-border);
      border-right: 1px solid var(--input__inner-disabled-border);
      border-bottom: 1px solid var(--input__inner-disabled-border);
      &:last-of-type {
        border-top-right-radius: 4px;
        border-bottom-right-radius: 4px;
      }
      .button-item-btn {
        color: #39adff;
        position: relative;
      }
    }
  }
}
.mib-tree-wrapper {
  height: 400px;
  overflow: auto;
}
</style>
