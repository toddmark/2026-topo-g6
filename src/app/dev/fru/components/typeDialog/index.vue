<template>
  <div>
    <hite-dialog
      :title="title"
      :visible="visible"
      width="1000px"
      height="80%"
      :append-to-body="false"
      @close="close"
    >
      <div class="dialog-wrapper" v-loading="loading">
        <hite-form
          ref="form"
          :model="formData"
          :rules="rules"
          label-width="64px"
          class="dialog-form"
          :class="{ 'dialog-form__disabled': disabled }"
          :disabled="disabled"
        >
          <hite-row :span="24" :gutter="0">
            <hite-col :span="12">
              <hite-form-item label="类型" prop="fruType">
                <hite-select
                  v-model="formData.fruType"
                  enum="fru_type_enum"
                  first
                  @change="onFruTypeChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="优先级" prop="priority">
                <hite-input-number
                  v-model="formData.priority"
                  controls-position="right"
                  placeholder="请输入"
                ></hite-input-number>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="表达式" prop="typeExpression">
                <hite-input
                  v-model="formData.typeExpression"
                  class="type-input"
                  placeholder="请输入"
                >
                  <div
                    slot="append"
                    class="iconfont-container"
                    @click="testTypeExpression"
                  >
                    <i class="iconfont">&#xe690;</i>
                  </div>
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="显示" prop="typeContent">
                <hite-input
                  v-model="formData.typeContent"
                  class="type-input"
                  placeholder="请输入"
                >
                  <div
                    slot="append"
                    class="iconfont-container"
                    @click="testTypeContent"
                  >
                    <i class="iconfont">&#xe690;</i>
                  </div>
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col v-if="imgCategory" :span="5">
              <hite-form-item label="图标" prop="fruFileCode">
                <div class="avater">
                  <img-setting
                    v-model="formData.fruFileCode"
                    :category="imgCategory"
                    :auto-commit="true"
                    :disabled="disabled"
                  >
                    <template #blank>
                      <svg-icon
                        :icon-class="noImageIconClass"
                        style="
                          transform: rotate(45deg);
                          width: 40px;
                          height: 40px;
                        "
                      ></svg-icon>
                    </template>
                  </img-setting>
                </div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="close">关闭</hite-button>
        <hite-button v-if="!disabled" :loading="saving" @click="save"
          >保存</hite-button
        >
      </div>
    </hite-dialog>

    <test-type-dialog
      v-if="testTypeDialogCfg.visible"
      :visible="testTypeDialogCfg.visible"
      :data="testTypeDialogCfg.data"
      :hideMap="testTypeDialogCfg.hideMap"
      @close="closeTestDialog"
    ></test-type-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-form {
  padding: 20px 0 10px 42px;
  .type-input {
    ::v-deep {
      .el-input-group__append {
        padding: 0;
        background-color: transparent;
        .iconfont-container {
          cursor: pointer;
          width: 39px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          .iconfont {
            font-size: 16px;
            color: #409eff;
          }
        }
      }
    }
  }

  &.dialog-form__disabled {
    ::v-deep {
      .img-noImg {
        cursor: not-allowed;
      }
    }
  }
}
</style>
