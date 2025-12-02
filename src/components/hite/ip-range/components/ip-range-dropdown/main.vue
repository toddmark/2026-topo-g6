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
            key="modeTabs"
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
          <template v-if="_mode == 'ip'">
            <hite-ip-address
              v-if="ipMode === SINGLE"
              ref="begin"
              v-model="_begin"
              :isDispatchChange="false"
              :isDispatchBlur="false"
              @ip-cursor-at-end="beginIpCursorAtEnd"
            ></hite-ip-address>
            <div v-else class="ip-textarea">
              <hite-form class="empty-form" inline>
                <hite-form-item>
                  <hite-input
                    v-model="ipString"
                    ref="ipStringInput"
                    placeholder="请输入"
                    type="textarea"
                    maxlength="99999999"
                    :autosize="{ minRows: 2, maxRows: 6 }"
                    @blur="handleIpStringBlur"
                    @focus="handleIpStringFocus"
                    @keydown.enter.native="handleIpTextAreaKeyDown"
                  ></hite-input>
                </hite-form-item>
              </hite-form>
            </div>

            <div class="ip-form-container">
              <hite-tooltip v-if="ipMode === BATCH" placement="top">
                <div slot="content">
                  <div>1.批量添加IP时，注意每行一个IP地址</div>
                  <div>2.选中输入框，通过回车换行增加更多IP</div>
                </div>
                <div class="icon-wrapper">
                  <i class="iconfont">&#xe6f0;</i>
                </div>
              </hite-tooltip>
              <hite-form class="ip-form" inline>
                <hite-form-item class="ip-form-item">
                  <hite-radio-group
                    v-model="ipMode"
                    key="ipRadioGroup"
                    class="ip-radio-group"
                    type="button"
                    :options="ipOptions"
                  ></hite-radio-group>
                </hite-form-item>
              </hite-form>
            </div>
          </template>

          <template v-else-if="_mode == 'subnet'">
            <hite-ip-address
              ref="begin"
              v-model="_begin"
              :isDispatchChange="false"
              :isDispatchBlur="false"
              @ip-cursor-at-end="beginIpCursorAtEnd"
            ></hite-ip-address>
            <span class="ip-split" key="ipSplit">/</span>
            <hite-form class="subnet-form" inline>
              <hite-form-item class="subnet-form-item">
                <hite-radio-group
                  v-model="_end"
                  key="subnetRadioGroup"
                  class="ip-radio-group"
                  type="button"
                  :options="subnetOptions"
                ></hite-radio-group>
              </hite-form-item>
              <hite-form-item class="subnet-form-item">
                <div class="select-subnet-wrapper">
                  <subnet-select v-model="networkAddress"></subnet-select>
                </div>
              </hite-form-item>
            </hite-form>
          </template>

          <template v-else-if="_mode == 'range'">
            <hite-ip-address
              ref="begin"
              v-model="_begin"
              :isDispatchChange="false"
              :isDispatchBlur="false"
              @ip-cursor-at-end="beginIpCursorAtEnd"
            ></hite-ip-address>
            <span class="ip-split" key="ipSplit2">-</span>
            <hite-ip-address
              key="subnetEnd"
              ref="end"
              v-model="_end"
              :isDispatchChange="false"
              :isDispatchBlur="false"
              @ip-cursor-at-start="endIpCursorAtStart"
            ></hite-ip-address>
          </template>
        </div>
      </div>
    </el-dropdown-menu>
  </el-dropdown>
</template>
<script src="./main.js"></script>
<style lang="scss" scoped>
.el-popper.el-dropdown-menu {
  &.ip-range-dropdown-menu {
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

        .hite-ip-address__input {
          width: 168px;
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
      min-width: 36px;
      border-radius: 0;
    }

    .el-radio-button__orig-radio:checked + .el-radio-button__inner {
      color: #39adff;
      border-color: #39adff;
    }
  }

  .select-subnet-wrapper {
    margin-left: 8px;
  }
}

.subnet-form,
.ip-form {
  font-size: 0;
}

.ip-textarea {
  width: 168px;
  ::v-deep {
    .el-textarea .el-textarea__inner {
      padding: 5px;
    }
  }
}

.ip-form-container {
  padding-left: 43px;
  position: relative;
  .icon-wrapper {
    position: absolute;
    left: 3px;
    top: 0;
    height: 32px;
    display: flex;
    align-items: center;
    .iconfont {
      font-size: 16px;
      color: #39adff;
      cursor: default;
    }
  }
}

.subnet-form-item,
.ip-form-item {
  padding-right: 0 !important;
  margin-right: 0 !important;
  margin-bottom: 0 !important;
}

.empty-form {
  ::v-deep {
    .el-form-item {
      padding-right: 0 !important;
      margin-right: 0 !important;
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
