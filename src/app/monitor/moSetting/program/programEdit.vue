<template>
  <div class="container programEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button
          type="primary"
          permission="monitor:program:add"
          @click="goAdd"
          >新增</hite-button
        >
        <hite-button v-if="ifShowTestBtn" type="primary" key="test" @click="openTest">测试</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="程序标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder="请输入"
                        maxlength="20"
                        :disabled="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="程序名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        enum="monitor_program_type"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      v-model="form.description"
                      type="textarea"
                      :rows="3"
                      placeholder="请输入
                        "
                      maxlength="255"
                    ></hite-input>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="程序信息" name="2">
              <main class="content">
                <snmp
                  v-if="form.type == 'snmp'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="snmp"
                  @childFn="receive"
                ></snmp>
                <shell
                  v-if="form.type == 'shell'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="shell"
                  @childFn="receive"
                ></shell>
                <sql
                  v-if="form.type == 'sql'"
                  :params="form.parameters.params"
                  :script="form.script"
                  ref="sql"
                  @childFn="receive"
                ></sql>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="指标信息" name="3">
              <main class="content">
                <hite-form-item label="指标">
                  <div>
                    <div class="a-wrapper">
                      <a
                        @click="newMetrics"
                        style="margin-left: 12px; color: #39adff"
                       >
                        <span style="margin-left: 4px">新增</span>
                      </a>
                    </div>
                    <div class="no-data" v-if="!form.programIndicatorDataList || form.programIndicatorDataList.length === 0">
                      <p>暂无数据</p>
                    </div>
                    <div class="indicator-list-container" v-else>
                      <div class="indicator-item" v-for="(item, index) in form.programIndicatorDataList" :key="item.resourceClass+'#'+item.indicator">
                        <div class="indicator-item-header">
                          <div class="header-switch">
                            <span class="header-switch-span" @click="switchIndicator(item)">
                              <i class="el-icon-arrow-right" v-if="!switchStatus[item.resourceClass+'#'+item.indicator]"></i>
                              <i class="el-icon-arrow-down" v-else></i>
                            </span>
                          </div>
                          <div class="header-content">
                            <div class="content-item">
                              <label>资源类型</label>
                              <span class="text">
                                <resource-meta
                                  v-model="item.resourceClass"
                                  :root="root"
                                  :disabled="true"
                                ></resource-meta>
                              </span>
                            </div>
                            <div class="content-item">
                              <label>指标</label>
                              <span class="text">
                                <hite-input
                                  v-model="item.indicatorLabel"
                                  maxlength="20"
                                  :disabled="true"
                                ></hite-input>
                              </span>
                            </div>
                            <div class="row-btn">
                              <i class="row-icon el-icon-delete" @click="deleteIndicator(item, index)"></i>
                            </div>
                          </div>
                        </div>
                        <div class="indicator-item-body" v-if="switchStatus[item.resourceClass+'#'+item.indicator]">
                          <hite-filter-panel v-model="item.conditions" :columns="properties[item.resourceClass]" :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                        </div>
                      </div>
                    </div>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="指标" :visible.sync="newMetricsVisible" width="560px" @close="newMetricsVisible = false">
      <div class="dialog-wrapper">
        <hite-form :model="newMetricsForm" :rules="newMetricsRules" label-position="left" label-width="80px" ref="alarmRuleForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="资源类型" prop="resourceClass">
              <resource-meta
                v-model="newMetricsForm.resourceClass"
                :root="root"
                placeholder="请选择"
                @change="resourceClassChange"
              ></resource-meta>
            </hite-form-item>
          </hite-row>
          <hite-row v-if="newMetricsForm.resourceClass != null && newMetricsForm.resourceClass != ''">
            <hite-form-item label="指标" prop="indicator">
              <!-- <hite-input :value="newMetricsForm.indicatorLabel" placeholder="请选择">
                <div class="append-icon" slot="append" @click="openDialogIndicator">
                  <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                </div>
              </hite-input>
              <input v-model="newMetricsForm.indicator" type="hidden" /> -->
              <indicator-select v-model="newMetricsForm.indicator" :meta="newMetricsForm.resourceClass" @load="onIndicatorLoad"></indicator-select>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="newMetricsVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmNewMetrics">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="指标" :visible.sync="dialogIndicatorVisible" width="1275px" @close="dialogIndicatorVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="indicatorTable" v-if="dialogIndicatorVisible" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <a @click="$router.push({name: 'metricsDetail', params:{selectClass: config.selectClass, id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogIndicatorVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIndicator">确定</hite-button>
      </div>
    </hite-dialog>
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./programEdit.js">
import indicator from '@/app/dev/display/indicator.vue';
</script>

<style lang="scss" scoped>
.programEdit-container {
  .no-data {
    border-top: 1px solid var(--static-table-wrapper-border-color);
    p {
      height: 20px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 20px;
      margin-top: 16px;
      margin-bottom: 16px;
      text-align: center;
    }
  }
  .indicator-list-container {
    .indicator-item {
      .indicator-item-header {
        display: flex;
        height: 36px;
        border: 1px solid var(--static-table-wrapper-border-color);
        .header-switch {
          width: 38px;
          height: 100%;
          border-right: 1px solid var(--static-table-wrapper-border-color);
          display: flex;
          justify-content: center;
          align-items: center;
          .header-switch-span {
            padding: 5px;
            cursor: pointer;
          }
        }
        .header-content {
          flex: 1;
          height: 100%;
          display: flex;
          align-items: center;
          .content-item {
            display: flex;
            align-items: center;
            >label {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              padding-left: 12px;
              padding-right: 8px;
            }
            .text {
              width: 300px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
            }
            &:nth-child(n+2) {
              margin-left: 12px;
            }
          }
          .row-btn {
            display: flex;
            align-items: center;
            margin-left: 12px;
            .row-icon {
              color: #39ADFF;
              font-size: 18px;
              &:not(:last-of-type) {
                margin-right: 8px;
              }
            }
          }
        }
      }
      .indicator-item-body {
        padding: 8px 8px 8px 37px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-top: 0 none;
      }
    }
  }
}
</style>