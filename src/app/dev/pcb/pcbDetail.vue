<template>
  <div class="container pcbDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="goAdd">新增</hite-button>
        <hite-button @click="goEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <el-tabs type="card" v-model="currentTab" :class="{ 'designer-tabs': currentTab === 'designer' }">
            <el-tab-pane label="概览" name="basic">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="型号" prop="model">
                      <hite-input v-model="form.model" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <meta-resource
                        v-model="form.resourceClass"
                        :root="root"
                        disabled
                      ></meta-resource>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="remark">
                      <hite-input
                        v-model="form.remark"
                        type="textarea"
                        :rows="3"
                        maxlength="255"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
            <el-tab-pane label="板卡设计" name="designer" class="designer-tab">
              <main class="tool-bar">
                <div class="bar-item">
                  <span class="item-label">端口标注</span>
                  <div class="item-content">
                    <hite-select v-model="form.showType" :options="showTypeOptions" disabled></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">标注颜色</span>
                  <div style="margin-left: 8px;">
                    <hite-color-picker
                      v-model="form.fontColor"
                      readonly
                    />
                  </div>
                </div>
                <div class="bar-item">
                  <div class="split-line"></div>
                </div>
                <div class="bar-item">
                  <span class="item-label">宽</span>
                  <div class="item-content">
                    <el-input-number v-model="form.width" :min="40" controls-position="right" disabled></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">高</span>
                  <div class="item-content">
                    <el-input-number v-model="form.height" :min="40" controls-position="right" disabled></el-input-number>
                  </div>
                </div>
              </main>
              <section class="designer-content">
                <div class="canvas" :style="{width: form.width + 'px', height: form.height + 'px'}">
                  <div :id="mountNodeId" key="3" style="display: flex; justify-content: center; align-items: center;" :style="form.background? 'background: url(ops/api/v1/icon/download/' + form.background + ')  50% 50% no-repeat; height: 100%;': ''"></div>
                </div>
              </section>
            </el-tab-pane>
          </el-tabs>
        </hite-form>
      </section>
    </section>
  </div>
</template>
  
<script src="./pcbDetail.js">
</script>

<style lang="scss" scoped>
.pcbDetail-container {
  .main-content {
    margin-left: -8px;
    margin-right: -8px;
  }
  .content-form {
    height: 100%;
  }
  .designer-tabs {
    height: 100%;
  }
  .designer-tab {
    height: 100%;
    .tool-bar {
      height: 40px;
      padding-left: 8px;
      padding-right: 8px;
      background: var(--el-collapse-item__header-bg);
      display: flex;
      align-items: center;
      .bar-item {
        height: 100%;
        display: flex;
        align-items: center;
        &:nth-child(n + 2) {
          margin-left: 16px;
        }
        .item-label {
          font-size: 14px;
          white-space: nowrap;
          color: var(--basic-font-color);
        }
        .item-content {
          margin-left: 8px;
          min-width: 110px;
          .el-select, .el-input-number {
            max-width: 160px;
          }
        }
        .split-line {
          display: inline-block;
          width: 1px;
          height: 16px;
          background: var(--leftside-body-border-color);
        }
        
      }
    }
    .designer-content {
      padding-top: 10px;
      padding-bottom: 10px;
      min-height: calc(100% - 40px);
      background: var(--tags-view-bg);
      .canvas {
        box-sizing: content-box;
        margin: 75px auto 0;
        overflow: auto;
        border: 1px solid var(--right-main-section-border-left);
        background: var(--basic-bg-color);
      }
    }
  }
  ::v-deep {
    .el-tabs__content {
      height: calc(100% - 41px);
      overflow: auto;
    }
  }
  .table {
    display: table;
    width: 100%;
    border-collapse:collapse;
    .table-header {
      display: table-header-group;
      background: var(--breadcrumb-nav-bg);
      .tr {
        display: table-row;
        height: 40px;
        >span {
          display: table-cell;
          padding-left: 16px;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          color: var(--basic-font-color);
          vertical-align: middle;
          &:last-child {
            padding-right: 16px;
          }
        }
      }
    }
    .table-body {
      display: table-row-group;
      .tr {
        display: table-row;
        height: 48px;
        >span {
          display: table-cell;
          padding-left: 16px;
          font-size: 14px;
          font-weight: 400;
          text-align: center;
          color: var(--basic-font-color);
          vertical-align: middle;
          &:last-child {
            padding-right: 16px;
          }
          &.port-img-span {
            padding-left: 24px;
          }
        }
      }
    }
  }
}
.add-item {
  display: inline-block;
  margin-top: 5px;
  margin-bottom: 5px;
  width: 80px;
  height: 40px;
  text-align: center;
}

.port-sel-dropdown-menu {
  .el-dropdown-menu__item {
    border-bottom: 1px dashed var(--basic-border-color);
  }
}
</style>
