<template>
  <el-dropdown
    ref="drop"
    trigger="click"
    placement="bottom-end"
    :hide-on-click="false"
    @visible-change="handleDDVisibleChange"
  >
    <div :class="iconWrapperClass">
      <svg-icon
        :icon-class="icon"
        style="width: 16px; height: 16px"
        :class-name="icon"
      />
    </div>

    <el-dropdown-menu
      slot="dropdown"
      ref="dropdownMenu"
      :split-button="true"
      class="ip-range-dropdown-menu"
    >
      <div class="dropdown-menu-main">
        <div class="dropdown-menu-main-header">
          <el-tabs
            v-if="ifHasBeenShown"
            v-model="_mode"
            class="dropdown-menu-main-header-tabs"
            @tab-click="handleModeTabClick"
          >
            <el-tab-pane
              v-for="opt in tabOptions"
              :name="opt.value"
              :key="opt.value"
            >
              <span class="tab-label" slot="label">{{ opt.label }}</span>
            </el-tab-pane>
          </el-tabs>
          <hite-button
            class="dropdown-menu-main-cfm-btn"
            @click="confirmAdd"
            type="text"
            size="mini"
            >确定
          </hite-button>
        </div>
        <div class="dropdown-menu-main-body">
          <hite-ip
            ref="begin"
            v-model="_begin"
            :ifValidateOnChange="false"
            :ifValidateOnBlur="false"
          ></hite-ip>
          <span class="ip-split" v-if="_mode == 'subnet'">/</span>
          <hite-radio-group
            v-model="_end"
            class="ip-radio-group"
            type="button"
            v-if="_mode == 'subnet'"
            :options="[
              { value: '24', label: 'C类' },
              { value: '16', label: 'B类' },
              { value: '8', label: 'A类' },
            ]"
          ></hite-radio-group>
          <span class="ip-split" v-if="_mode == 'range'">-</span>
          <hite-ip
            ref="end"
            :readonlys="[false, false, false, false]"
            v-model="_end"
            v-if="_mode == 'range'"
            :ifValidateOnChange="false"
            :ifValidateOnBlur="false"
          ></hite-ip>
        </div>
      </div>
    </el-dropdown-menu>
  </el-dropdown>
</template>
<script src="./main.js"></script>
<style lang="scss" scoped>
.ip-range-dropdown-menu {
  background: var(--el-dialog__body-bg);
  border: 1px solid var(--el-collapse-item-border-color);
  padding-top: 0;
  padding-bottom: 0;

  .dropdown-menu-main {
    padding-bottom: 10px;
    // min-width: 300px;
    min-width: 216px;

    .dropdown-menu-main-header {
      position: relative;

      .dropdown-menu-main-cfm-btn {
        position: absolute;
        right: 0;
        top: 0;
        border: none;
        padding: 6px 8px 2px 0;
      }
    }

    .dropdown-menu-main-body {
      display: flex;
      margin: 10px 8px 0;
      font-size: 14px;

      .ips-wrapper {
        width: 168px;
        padding: 0 10px;
        font-size: 14px;
      }

      .ip-split {
        font-size: 14px;
        height: 32px;
        line-height: 32px;
        margin-left: 4px;
        margin-right: 4px;
        color: var(--date-picker-range-disabled-color);
      }
    }
  }
}

::v-deep {
  .dropdown-menu-main-header-tabs {
    padding-top: 6px;

    &.el-tabs.el-tabs--top .el-tabs__header {
      margin-bottom: 0;

      .el-tabs__nav-scroll {
        padding: 0 44px 0 8px;

        .el-tabs__nav {
          padding-bottom: 2px;

          .el-tabs__item {
            height: 22px;
            line-height: 22px;
            padding: 0;

            .tab-label {
              padding: 0 8px;
              user-select: none;
            }
          }
        }
      }
    }

    .dropdown-menu-main-cfm-btn {
      font-size: 14px;
    }
  }

  .dropdown-menu-main-cfm-btn {
    & > span {
      display: inline-block;
      height: 22px;
      line-height: 22px;
      color: #39adff;
    }
  }

  .ips-wrapper {
    .native-input {
      height: 30px;
    }

    .dot {
      height: 30px !important;
    }
  }

  .ip-radio-group {
    .el-radio-button .el-radio-button__inner {
      padding: 0 5px;
      color: var(--basic-font-color);
      background-color: var(--basic-bg-color);
      border-color: var(--basic-border-color);
    }

    .el-radio-button__orig-radio:checked + .el-radio-button__inner {
      color: #39adff;
      border-color: #39adff;
    }
  }
}
</style>
<style lang="scss">
.ip-range-dropdown-menu {
  &.el-popper[x-placement^="bottom"],
  &.el-popper[x-placement^="top"] {
    .popper__arrow {
      border-bottom-color: var(--basic-border-color);
      border-top-color: var(--basic-border-color);

      &::after {
        border-bottom-color: var(--el-dialog__body-bg);
        border-top-color: var(--el-dialog__body-bg);
      }
    }
  }
}
</style>
