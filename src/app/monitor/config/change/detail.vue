<template>
  <div style="height: 100%">
    <div class="compare container">
      <div class="main-wrapper">
        <div class="main-content">
          <div class="btns">
            <hite-button key="back" @click="goback">返回</hite-button>
            <hite-button v-if="folded" key="unfold" @click="unfold">
              显示未更改区域
            </hite-button>
            <hite-button v-else key="fold" @click="fold">
              折叠未更改区域
            </hite-button>
            <hite-button
              key="export"
              :loading="exporting"
              @click="exportResult"
            >
              导出结果
            </hite-button>
          </div>
          <div class="compare-monaco-diff">
            <MonacoDiff
              v-if="loaded"
              ref="monacoDiff"
              :originalText="sourceContent"
              :modifiedText="targetContent"
            >
              <template slot="header">
                <MonacoDiffHeader
                  :leftText="sourceTitle"
                  :rightText="targetTitle"
                />
              </template>
            </MonacoDiff>
          </div>
        </div>
      </div>
    </div>
    <monacoDiffShot
      v-if="ifShowDiffShot"
      ref="monacoDiffShot"
      :sourceContent="sourceContent"
      :targetContent="targetContent"
      :sourceTitle="sourceTitle"
      :targetTitle="targetTitle"
      :fileName="fileName"
      @expored="diffShotExpored"
    />
  </div>
  <!-- <div>
    <div class="btns">
      <hite-button :loading="exporting" @click="exportResult"
        >导出结果</hite-button
      >
    </div>
    <div
      v-if="compareMonacoDiffShowing"
      class="compare-monaco-diff"
      ref="compareMonacoDiff"
    >
      <MonacoDiff
        :originalText="sourceContent"
        :modifiedText="targetContent"
        ref="monacoDiff"
      >
        <template slot="header">
          <MonacoDiffHeader :leftText="sourceTitle" :rightText="targetTitle" />
        </template>
      </MonacoDiff>
    </div>
  </div> -->
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped>
.compare {
  font-size: 14px;
  .main-wrapper {
    padding-bottom: 24px;
    .main-content {
      display: flex;
      flex-direction: column;
      .btns {
        ::v-deep {
          .el-button {
            height: 32px;
            float: left;
          }
        }
      }
      .compare-monaco-diff {
        flex: 1;
        margin-top: 8px;
        position: relative;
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
