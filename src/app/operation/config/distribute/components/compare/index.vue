<template>
  <div style="height: 100%">
    <div class="compare container">
      <div class="main-wrapper">
        <div class="main-content">
          <div class="btns">
            <slot name="prev-btns"></slot>
            <hite-form
              class="choose-form"
              :model="chooseForm"
              label-width="42px"
              style="padding-left: 10px; overflow: hidden"
              inline
            >
              <hite-form-item label="左侧：" style="padding-right: 0">
                <hite-select
                  v-model="chooseForm.left"
                  :options="leftFileOptions"
                ></hite-select>
              </hite-form-item>
              <hite-form-item label="" style="padding-right: 0">
                <div
                  style="
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 32px;
                    cursor: pointer;
                    color: #39adff;
                  "
                  title="交换"
                  @click="exchangeBothSide"
                >
                  <i class="iconfont" style="font-size: 18px">&#xe67a;</i>
                </div>
              </hite-form-item>
              <hite-form-item label="右侧：">
                <hite-select
                  v-model="chooseForm.right"
                  :options="rightFileOptions"
                ></hite-select>
              </hite-form-item>
            </hite-form>
            <hite-button class="export-btn" :loading="exporting" @click="exportResult"
              >导出对比结果</hite-button
            >
          </div>
          <div v-if="loaded" class="monaco-container">
            <div class="compare-monaco-diff">
              <MonacoDiff
                :originalText="leftInfo.content"
                :modifiedText="rightInfo.content"
              >
                <template slot="header">
                  <MonacoDiffHeader
                    :leftText="leftInfo.label"
                    :rightText="rightInfo.label"
                  />
                </template>
              </MonacoDiff>
            </div>
            <div class="compare-monaco-editor">
              <MonacoEditor :text="thirdInfo.content">
                <template slot="header">
                  <MonacoHeader :text="thirdInfo.label" />
                </template>
              </MonacoEditor>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.compare {
  font-size: 14px;
  .main-wrapper {
    .main-content {
      display: flex;
      flex-direction: column;
      .btns {
        display: flex;
        .choose-form {
          .el-form-item {
            &:last-child {
              padding-right: 0 !important;
              margin-right: 0;
            }
          }
        }

        .export-btn {
          margin-left: 8px;
        }

        ::v-deep {
          .el-button {
            height: 32px;
          }
        }
        &::after {
          content: "";
          display: block;
          clear: both;
        }
      }
      .monaco-container {
        margin-top: 8px;
        flex: 1;
        display: flex;
        .compare-monaco-diff {
          flex: 2;
          position: relative;
        }
        .compare-monaco-editor {
          flex: 1;
        }
      }
    }
  }
}

.screenshot {
  position: fixed;
  left: 0;
  top: 1000vh;
  width: 1600px;
  ::v-deep {
    .monaco-diff-container {
      display: block;
    }
  }
}
</style>
