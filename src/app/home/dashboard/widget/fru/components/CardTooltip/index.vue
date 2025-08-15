<template>
  <hite-tooltip
    popper-class="common-tooltip fru-card-tooltip"
    placement="top-start"
    visibleArrow
    :enterable="false"
  >
    <div slot="content">
      <div class="tooltip-form">
        <div
          class="tooltip-form-item"
          v-for="attrItem in attributeList"
          :key="attrItem.key + '：' + attrItem.value"
        >
          <div class="tooltip-form-label">{{ attrItem.key }}：</div>
          <div class="tooltip-form-value">
            <hite-placeholder
              placeholderClass="hite-placeholder-fru-value"
              :value="attrItem.value"
            />
          </div>
        </div>
      </div>
    </div>
    <slot></slot>
  </hite-tooltip>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.tooltip-form {
  width: 300px;
  max-height: 450px;
  overflow-y: auto;
  padding: 12px 18px;

  .tooltip-form-item {
    display: flex;
    line-height: 22px;
    margin-top: 8px;

    &:first-child {
      margin-top: 0;
    }

    .tooltip-form-label {
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
    }

    .tooltip-form-value-last-type {
      color: var(--basic-font-color);
    }

    .tooltip-form-value {
      word-break: break-all;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;

      &.tooltip-form-value-green {
        color: var(--el-progress-bar-green);
      }

      &.tooltip-form-value-offline {
        color: var(--ip-offline-font-color);
      }

      &.tooltip-form-value-unknown {
        color: var(--ip-unknown-font-color);
      }

      ::v-deep {
        .hite-placeholder-fru-value {
          white-space: normal;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.fru-card-tooltip {
  padding: 0;
}
</style>
