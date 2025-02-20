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
          label-width="80px"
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
              <hite-form-item label="字段" prop="propertyExpression">
                <hite-input
                  v-model="formData.propertyExpression"
                  class="type-input"
                  placeholder="请输入"
                >
                  <div
                    slot="append"
                    class="iconfont-container"
                    @click="testPropertyExpression"
                  >
                    <i class="iconfont">&#xe690;</i>
                  </div>
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="字段显示" prop="propertyContent">
                <hite-input
                  v-model="formData.propertyContent"
                  class="type-input"
                  placeholder="请输入"
                >
                  <div
                    slot="append"
                    class="iconfont-container"
                    @click="testPropertyContent"
                  >
                    <i class="iconfont">&#xe690;</i>
                  </div>
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="值显示" prop="valueType">
                <hite-radio-group
                  v-model="formData.valueType"
                  enum="fru_content_value_enum"
                  first
                  @change="onValueTypeChange"
                ></hite-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col v-if="formData.valueType === 1" :span="24">
              <hite-form-item label="显示" prop="valueContent">
                <hite-input
                  v-model="formData.valueContent"
                  class="type-input"
                  placeholder="请输入"
                >
                  <div
                    slot="append"
                    class="iconfont-container"
                    @click="testValueContent"
                  >
                    <i class="iconfont">&#xe690;</i>
                  </div>
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col v-else-if="formData.valueType === 2" :span="24">
              <hite-form-item
                class="form-item__valueExtraConfig"
                label="字典"
                prop="valueExtraConfig"
              >
                <dict-table
                  v-model="formData.valueExtraConfig"
                  :disabled="disabled"
                />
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

    <test-content-dialog
      v-if="testContentDialogCfg.visible"
      :visible="testContentDialogCfg.visible"
      :data="testContentDialogCfg.data"
      :hideMap="testContentDialogCfg.hideMap"
      @close="closeTestDialog"
    ></test-content-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-form {
  padding: 20px 0 10px 21px;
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

  .form-item__valueExtraConfig {
    ::v-deep {
      .el-form-item__label::before {
        content: "*";
        color: #f56c6c;
        margin-right: 4px;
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
