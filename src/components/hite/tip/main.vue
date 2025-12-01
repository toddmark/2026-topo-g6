<template>
  <div class="alert-display">
    <div class="alert-display-text">
      <i class="el-icon-info"></i>
      <div class="alert-display-word">
        <slot></slot>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: "HiteTip",
  props: {
    text: {
      type: String,
      default: "",
    },
  },
};
</script>
<style lang="scss" scoped>
.alert-display {
  padding: 5px 16px;
  background: rgba(20, 137, 244, 0.1);
  border-radius: 4px;
  opacity: 1;

  .alert-display-text {
    display: flex;
    font-size: 0;
    font-weight: 400;
    color: var(--basic-font-color);
    line-height: 22px;

    .el-icon-info {
      color: #39adff;
      font-size: 14px;
      margin-top: 4px;
      margin-right: 4px;
    }

    .alert-display-word {
      font-size: 14px;
      flex: 1;

      .urgency {
        color: #f84040;
      }

      .senior {
        color: #ac2de9;
      }

      .lurgency {
        color: #f88240;
      }

      .general {
        color: #90793d;
      }

      .hint {
        color: #44b2ff;
      }
    }
  }
}
</style>
