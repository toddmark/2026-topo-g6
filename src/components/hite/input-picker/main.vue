<template>
  <div
    class="hite-input-picker"
    :class="{ readonly: readonly, 'disable-edit': disableEdit }"
  >
    <div class="picker-ipt-container">
      <hite-input
        class="picker-ipt"
        v-model="inputValue"
        v-on="$listeners"
        v-bind="$attrs"
        :readonly="readonly || disableEdit"
        ref="ipt"
        @click.native="handleIptClick"
      >
        <template v-slot:prepend>
          <slot name="prepend"></slot>
        </template>
        <template v-slot:prefix>
          <slot name="prefix"></slot>
        </template>
        <template v-slot:suffix>
          <slot name="suffix"></slot>
        </template>
        <template v-slot:append>
          <slot name="append"></slot>
        </template>
      </hite-input>
    </div>

    <div
      v-if="useDefaultAppend && !readonly"
      class="append"
      @click="handleDefaultAppendClick"
      :title="title"
    >
      <div class="append-icon">
        <i class="iconfont">&#xe693;</i>
      </div>
    </div>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-input-picker {
  display: flex;

  .picker-ipt-container {
    flex: 1;
    cursor: pointer;
    ::v-deep {
      .el-input__inner {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
        &[readonly] {
          cursor: pointer;
        }
      }
    }
  }

  .append {
    background: transparent;
    border: 1px solid var(--basic-border-color);
    transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
    border-left: none;
    color: #909399;
    vertical-align: middle;
    display: table-cell;
    position: relative;
    border-radius: 0 4px 4px 0;
    width: 32px;
    white-space: nowrap;
    .append-icon {
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      .iconfont {
        font-size: 16px;
        color: #39adff;
        transition: color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
      }
    }
  }

  &:not(.readonly):hover {
    .picker-ipt-container {
      ::v-deep {
        .el-input__inner {
          border-color: var(--input__inner-hover-border);
        }
      }
    }

    .append {
      border-color: var(--input__inner-hover-border);
      .append-icon {
        i.iconfont {
          color: #39adff;
        }
      }
    }
  }

  &.readonly {
    .picker-ipt-container {
      ::v-deep {
        input.el-input__inner[readonly] {
          background: var(--input__inner-disabled-bg);
          border-top-right-radius: 4px;
          border-bottom-right-radius: 4px;
          cursor: default;
        }
      }
    }
    .append {
      background: var(--input__inner-disabled-bg);
      .append-icon {
        .iconfont {
          color: #909399;
        }
      }
    }
  }

  &.disable-edit {
    .picker-ipt-container {
      ::v-deep {
        .el-input__inner[readonly] {
          background: var(--input__inner-bg);
        }
      }
    }
  }
}
</style>
