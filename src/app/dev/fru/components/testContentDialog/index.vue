<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="700px"
    height="80%"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        ref="form"
        :model="formData"
        :rules="rules"
        label-width="84px"
        class="dialog-form"
      >
        <hite-row :span="24" :gutter="0">
          <hite-col v-if="!hideMap.propertyExpression" :span="24">
            <hite-form-item label="字段" prop="regex">
              <hite-input
                v-model="formData.regex"
                class="type-input"
                placeholder="请输入"
                disabled
              >
              </hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col v-if="!hideMap.propertyContent" :span="24">
            <hite-form-item label="字段显示" prop="resultPrepared">
              <hite-input
                v-model="formData.resultPrepared"
                class="type-input"
                placeholder="请输入"
                disabled
              >
              </hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col v-if="!hideMap.valueContent" :span="24">
            <hite-form-item label="显示" prop="resultPrepared">
              <hite-input
                v-model="formData.resultPrepared"
                class="type-input"
                placeholder="请输入"
                disabled
              >
              </hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col v-if="!hideMap.input" :span="24">
            <hite-form-item label="测试内容" prop="input">
              <hite-input
                v-model="formData.input"
                class="type-input"
                placeholder="请输入"
                :maxlength="999999"
              >
              </hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col v-if="result" :span="24">
            <hite-form-item label="测试结果">
              <hite-input
                :value="result"
                :rows="3"
                type="textarea"
                readonly="readonly"
              ></hite-input>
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
      <hite-button :loading="testing" @click="test">测试</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-form {
  padding: 20px 24px 10px 42px;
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
}
</style>
