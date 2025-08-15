<template>
  <hite-dialog title="删除" :visible="visible" width="500px" top="40vh">
    <!-- -->
    <div class="content">
      <div class="icon-line">
        <svg-icon class="icon-left" icon-class="a-Group2894"></svg-icon>
        <span class="info"> 是否确认删除所选图元？ </span>
      </div>
      <p class="tip">
        <hite-checkbox v-model="checkDeleteResource" class="tip-checkbox" />
        <span class="tip-p">
          同时彻底删除资源（从系统中彻底删除所选资源且相关的实时告警会自动恢复）
        </span>
      </p>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="cancel">取消</hite-button>
      <hite-button @click="confirm">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  name: 'DeleteDialog',

  data() {
    return {
      visible: false,
      checkDeleteResource: false,
    };
  },

  mounted() {

  },

  methods: {
    confirm() {
      return new Promise((resolve, reject) => {
        resolve(123);
      });
    },
    cancel() {
      this.visible = false;
    },
    show(){
      this.visible = true;
    }
  },
};
</script>
<style lang="scss" scoped>
.content {
  padding: 20px 40px;
  font-size: 16px;

  .icon-line {
    display: flex;
  }

  .icon-left {
    margin-right: 10px;
    width: 30px;
    height: 30px;
  }

  .info {
    line-height: 30px;
  }

  .tip {
    margin-top: 5px;
    margin-left: 40px;
    display: flex;
  }

  .tip-checkbox {
    ::v-deep .el-checkbox__inner {
      zoom: 1.5;
    }
  }

  .tip-p {
    display: inline-block;
    margin-left: 10px;
    width: 290px;
  }
}
</style>
