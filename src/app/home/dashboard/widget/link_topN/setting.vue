<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select v-model="form.frequency" enum="widget_frequency"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="选择链路" prop="linkIds">
                      <hite-reference :items="form.linkLabels" paramKey="id" paramLabel="label" multiple @closeItem="closeLinkIds" placeholder="请选择">
                        <div class="append-icon" @click="openLinkTableDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24">
                    <hite-form-item label="性能指标项" prop="showItems">
                      <hite-reference :items="form.showItemsArray" paramKey="id" paramLabel="label" multiple @closeItem="closeShowItems" placeholder="请选择">
                        <div class="append-icon" @click="openIndicatorItemDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="TOPN指标项" prop="orderItem">
                      <hite-select v-model="form.orderItem" :options="orderItemOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="TOPN" prop="topN">
                      <hite-select v-model="form.topN" :options="[5, 10, 15, 20, 30]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="排列顺序" prop="orderType">
                      <hite-radio-group v-model="form.orderType" :options="orderTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="展示类型" prop="showType">
                      <el-radio-group v-model="form.showType" @input="showTypeChange">
                        <el-radio label="1">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-table" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="2">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-bar" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.showType == '2'">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showUnit">单位</hite-checkbox>
                        <hite-checkbox label="showTag">标签</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="链路" :visible.sync="linkTableVisible" width="720px" @close="linkTableVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="linkTable" v-if="linkTableLoaded" v-model="linkTableConfig" :page="linkPage" paginationBrief @load="loadLinkPage">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="linkTableVisible = false">取消</hite-button>
        <hite-button @click="confirmLink">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="性能指标项" :visible.sync="newMetricsVisible" width="1300px" @close="newMetricsVisible = false">
      <div class="dialog-content">
        <div class="sync-left">
          <div class="sync-left-top">
            <span class="sync-label">指标</span>
            <hite-select v-model="newMetricsForm.indicatorId" :options="indicatorOptions" @change="v => indicatorChange(v)"></hite-select>
          </div>
          <div class="sync-body">
            <div class="body-title">待选指标项({{ unSelectedIndicatorItemsPage? unSelectedIndicatorItemsPage.length: 0 }})</div>
            <div class="left-table">
              <hite-static-table class="newMetrics-static-table" ref="indicatorItemsTable" :config="indicatorItemsTableConfig" 
                :value="unSelectedIndicatorItemsPage" @selectionChange="indicatorItemsTableSelectionChange"
                >
              </hite-static-table>
            </div>
          </div>
        </div>
        <div class="sync-middle-wrapper">
          <div class="sync-middle to-right" :class="{disabled: (unSelectedIndicatorItemsPage.length == 0 || indicatorItemsTableSelectedCount == 0)}" @click="addResource">
          </div>
          <div class="sync-middle to-left" :class="{disabled: (form.selIndicatorItemsPage.length == 0 || selIndicatorItemsTableSelectedCount == 0)}" @click="removeResource">
          </div>
        </div>
        <div class="sync-right">
          <div class="sync-body">
            <div class="body-title">已选指标项({{ form.selIndicatorItemsPage? form.selIndicatorItemsPage.length: 0 }})</div>
            <div class="right-table">
              <hite-static-table class="newMetrics-static-table" ref="selIndicatorItemsTable" :config="indicatorItemsTableConfig" 
              :value="form.selIndicatorItemsPage" @selectionChange="selIndicatorItemsTableSelectionChange"
              >
              </hite-static-table>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="newMetricsVisible = false">取消</hite-button>
        <hite-button @click="confirmNewMetrics">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .dialog-content {
    height: 557px;
    padding: 24px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .sync-left, .sync-right {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .sync-left {
      .sync-left-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .sync-label {
          white-space: nowrap;
          color: var(--basic-font-color);
          font-size: 14px;
          font-weight: 400;
          margin-right: 5px;
        }
      }
    }
    .sync-right {
      padding-top: 32px;
      .right-table {
        border: 1px solid var(--static-table-wrapper-border-color);
        flex: 1;
        overflow: hidden;
      }
    }
    .sync-body {
      padding-top: 8px;
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      .body-title {
        height: 36px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;
        padding-left: 12px;
        padding-right: 12px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 36px;
      }
      .del-div {
        padding: 5px 11px 5px 11px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;
      }
    }
    .sync-middle-wrapper {
      width: 40px;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin-left: 24px;
      margin-right: 24px;
      .sync-middle {
        width: 40px;
        height: 36px;
        background: #147BF4;
        border-radius: 4px 4px 4px 4px;
        cursor: pointer;
        text-align: center;
        margin: 2px 0;
        &.to-right {
          &::before {
            content: '>';
          }
        }
        &.to-left {
          &::before {
            content: '<';
          }
        }
        &::before {
          color: rgba(255,255,255,0.96);
          font-size: 14px;
          line-height: 36px;
          text-align: center;
        }
        &.disabled {
          background: #74B9FF;
        }
      }
    }

    .main-table-container {
      flex: 1;
      overflow: auto;
      // border: 0 none;
      ::v-deep {
        .btn-group {
          margin: 0;
          padding: 5px 11px 5px 11px;
          border: 1px solid var(--static-table-wrapper-border-color);
          border-bottom: 0 none;
        }
        .input-with-select {
          width: 360px;
        }

        .table-content {
          border: 1px solid var(--static-table-wrapper-border-color);
          overflow-x: hidden;
        }
      }
    }

    ::v-deep {
      .static-table-container {
        .table-wrapper {
          .static-table-wrapper {
            // border: 0 none;
            border-right: 1px solid var(--static-table-wrapper-border-color);
            &::after {
              width: 0;
              height: 0;
              display: none;
            };
            .headerRowClassName th:nth-last-of-type(2) {
              border-right: none;
            }
            .el-table__body td.el-table__cell:last-of-type {
              border-right: none;
            }
          }
        }
      }
    }
    .left-table {
      flex: 1;
      overflow: hidden;
      ::v-deep .static-table-container {
        .table-wrapper {
          .static-table-wrapper {
            border-right: 1px solid var(--static-table-wrapper-border-color);
          }
        }
      }
    }
    .right-table {
      ::v-deep .static-table-container {
        .table-wrapper {
          .static-table-wrapper {
            border: 0 none;
          }
        }
      }
    }
  }
</style>
