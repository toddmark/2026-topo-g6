<template>
  <div class="container northInterface-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode && !form.state"
          key="edit"
          permission="sso:northInterface:edit"
          @click="goEdit"
        >编辑
        </hite-button
        >
        <hite-button v-if="ifAddMode || ifEditMode" key="save" @click="save" :disabled="ifEditMode && !unsave"
        >保存
        </hite-button
        >
        <hite-button
          v-if="ifEditMode"
          key="add"
          permission="sso:northInterface:add"
          @click="goAdd"
        >新增
        </hite-button
        >
      </div>
      <section class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            :disabled="ifDetailMode"
            label-width="100px"
            :rules="rules"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        disabled
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="form.type"
                        placeholder="请选择"
                        :disabled="ifEditMode || ifDetailMode"
                        :options="typeOpts"
                        @handle-change="handleTypeChange"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      class="northInterface-form-item"
                      label="管理状态"
                      prop="state"
                    >
                      <hite-switch
                        v-model="form.state"
                        :disabled="ifSystemFlag"
                        :active-value="true"
                        :inactive-value="false"
                        active-text="启用"
                        inactive-text="停用"
                      ></hite-switch>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        :rows="3"
                        placeholder="请输入
                    "
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="接口设置" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item
                      class="northInterface-form-item"
                      label="主机"
                      prop="host"
                    >
                      <hite-ip-address
                        v-model="form.host"
                        :readonlys="[
                          ifDetailMode,
                          ifDetailMode,
                          ifDetailMode,
                          ifDetailMode,
                        ]"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口" prop="port">
                      <el-input-number
                        class="interface-number"
                        :min="1"
                        :precision="0"
                        v-model="form.port"
                        :controls="false"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="ifShowUname" :span="12">
                    <hite-form-item label="用户名" prop="userName">
                      <hite-input
                        v-model="form.userName"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="ifShowPwd" :span="12">
                    <hite-form-item label="密码" prop="password">
                      <hite-input-password
                        v-model="form.password"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="发送设置" name="3">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item
                      class="northInterface-form-item"
                      label="通知类型"
                      prop="method"
                    >
                      <el-checkbox v-model="form.resourceEnable" disabled>资源</el-checkbox>
                      <el-checkbox v-model="form.performanceEnable"
                                   @change="(checked) =>handleEnableChange(ENUM.performance, checked)">性能
                      </el-checkbox>
                      <el-checkbox v-model="form.alarmEnable"
                                   @change="(checked) => handleEnableChange(ENUM.alarm, checked)">告警
                      </el-checkbox>
                      <el-checkbox v-if="!isTypeIOM" v-model="form.stateEnable"
                                   @change="(checked) => handleEnableChange(ENUM.state, checked)">通断
                      </el-checkbox>
                    </hite-form-item>
                  </hite-col>
                  <el-col v-if="methods.length > 0" :span="24">
                    <hite-form-item label="通知内容">
                      <el-tabs v-model="currentTab" type="card">
                        <el-tab-pane v-for="method in methods" :key="method.value" :name="method.value">
                          <span class="label__customize" slot="label">{{ method.label }}</span>
                          <div class="method-body">
                            <el-row>
                              <template v-if="method.value === ENUM.resource">
                                <el-col :span="24">
                                  <hite-form-item label="资源topic" class="northInterface-form-item" label-width="120px"
                                                  prop="resourceTopic" key="resourceTopic">
                                    <hite-input v-model="form.resourceTopic" :maxlength="200"
                                                placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item label="发送频率(分钟)" class="northInterface-form-item"
                                                  label-width="120px" prop="resourceFrequency" key="resourceFrequency">
                                    <el-input-number :min="60" :precision="0" class="interface-number"
                                                     v-model="form.resourceFrequency" :controls="false"
                                                     placeholder="请输入"/>
                                  </hite-form-item>
                                </el-col>
                              </template>
                              <template v-else-if="method.value === ENUM.performance">
                                <el-col :span="24">
                                  <hite-form-item label="性能topic" class="northInterface-form-item" label-width="120px"
                                                  prop="performanceTopic" key="performanceTopic">
                                    <hite-input v-model="form.performanceTopic" :maxlength="200"
                                                placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item label="实时发送" class="northInterface-form-item" label-width="120px"
                                                  prop="performanceSyncEnable" key="performanceSyncEnable">
                                    <el-checkbox v-model="form.performanceSyncEnable"></el-checkbox>
                                  </hite-form-item>
                                  <hite-form-item v-if="!form.performanceSyncEnable" label="发送频率(分钟)" class="northInterface-form-item"
                                                  label-width="120px" prop="performanceFrequency"
                                                  key="performanceFrequency">
                                    <el-input-number :min="1" :precision="0" class="interface-number"
                                                     v-model="form.performanceFrequency" :controls="false"
                                                     placeholder="请输入"/>
                                  </hite-form-item>
                                </el-col>
                              </template>
                              <template v-else-if="method.value === ENUM.alarm">
                                <el-col :span="24">
                                  <hite-form-item label="告警topic" class="northInterface-form-item" label-width="120px"
                                                  prop="alarmTopic" key="alarmTopic">
                                    <hite-input v-model="form.alarmTopic" :maxlength="200"
                                                placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item
                                    label="实时发送"
                                    class="northInterface-form-item"
                                    label-width="120px"
                                    prop="alarmSyncEnable"
                                    key="alarmSyncEnable"
                                  >
                                    <el-checkbox
                                      v-model="form.alarmSyncEnable"
                                      :disabled="alarmSyncEnableDisabled"
                                    ></el-checkbox>
                                  </hite-form-item>
                                  <hite-form-item v-if="!form.alarmSyncEnable" label="发送频率(分钟)"
                                                  class="northInterface-form-item" label-width="120px"
                                                  prop="alarmFrequency" key="alarmFrequency">
                                    <el-input-number :min="1" :precision="0" class="interface-number"
                                                     v-model="form.alarmFrequency" :controls="false"
                                                     placeholder="请输入"/>
                                  </hite-form-item>
                                  <hite-form-item
                                    label="告警类型"
                                    class="northInterface-form-item"
                                    label-width="120px"
                                    prop="_alarmType"
                                    key="_alarmType"
                                  >
                                    <hite-select
                                      v-model="form._alarmType"
                                      enum="monitor_detector_type"
                                      ref="alarmTypeSelect"
                                      :ignore="['ip', 'storm']"
                                      placeholder="请选择"
                                      multiple
                                    ></hite-select>
                                  </hite-form-item>
                                  <hite-form-item
                                    label="告警状态"
                                    class="northInterface-form-item"
                                    label-width="120px"
                                    prop="_alarmStatus"
                                    key="_alarmStatus"
                                  >
                                    <hite-select
                                      v-model="form._alarmStatus"
                                      enum="alarm_event_type"
                                      :diabledEnumValues="alarmStatusDiabledEnumValues"
                                      :disabled="alarmStatusDisabled"
                                      placeholder="请选择"
                                      multiple
                                    ></hite-select>
                                  </hite-form-item>
                                </el-col>
                              </template>
                              <template v-else-if="method.value === ENUM.state">
                                <el-col :span="24">
                                  <hite-form-item label="通断topic" class="northInterface-form-item" label-width="120px"
                                                  prop="stateTopic" key="stateTopic">
                                    <hite-input v-model="form.stateTopic" :maxlength="200"
                                                placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item label="实时发送" class="northInterface-form-item" label-width="120px"
                                                  prop="stateSyncEnable" key="stateSyncEnable">
                                    <el-checkbox v-model="form.stateSyncEnable"></el-checkbox>
                                  </hite-form-item>
                                  <hite-form-item v-if="!form.stateSyncEnable" label="发送频率(分钟)"
                                                  class="northInterface-form-item" label-width="120px"
                                                  prop="stateFrequency" key="stateFrequency">
                                    <el-input-number :min="1" :precision="0" class="interface-number"
                                                     v-model="form.stateFrequency" :controls="false"
                                                     placeholder="请输入"/>
                                  </hite-form-item>
                                </el-col>
                              </template>
                            </el-row>
                          </div>
                        </el-tab-pane>
                      </el-tabs>
                    </hite-form-item>
                  </el-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="资源配置" name="4">
              <main class="content">
                <hite-row>
                  <el-col :span="24">
                    <hite-form-item label="资源类型" key="resourceClass" prop="resourceClass">
                      <div class="tree-wrapper">
                        <el-input
                          v-show="false"
                          v-model="form.resourceClass"
                        ></el-input>
                        <hite-tree
                          class="filter-tree resource-tree"
                          key="resourceTree"
                          :indent="24"
                          :data="resourceTree"
                          :highlight-current="true"
                          :expand-on-click-node="false"
                          node-key="name"
                          show-checkbox
                          default-expand-all
                          check-strictly
                          :render-content="renderResourceContent"
                          ref="resourceTree"
                          @check="checkResourceNode"
                        >
                        </hite-tree>
                      </div>
                    </hite-form-item>
                  </el-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </section>
    </section>
    <hite-dialog
      class="common-dialog indicator-dialog"
      title="指标配置"
      :visible="indicatorDialog.visible"
      :hasBdrBtmRds="ifDetailMode"
      width="800px"
      height="80%"
      @close="closeIndicatorDialog"
    >
      <div class="dialog-wrapper" v-loading="indicatorDialog.loading">
        <hite-form
          :model="indicatorDialog.form"
          :rules="indicatorDialog.rules"
          :disabled="ifDetailMode"
          label-position="right"
          label-width="50px"
          ref="indicatorDialogForm"
          class="content-form"
        >
          <hite-form-item label="指标" prop="_indicators" key="_indicators">
            <div class="checkbox-group-wrapper">
              <el-checkbox
                v-model="indicatorDialog.form._checkAllIndicators"
                label="全选"
                key="_checkAllIndicators"
                :indeterminate="
                  indicatorDialog.form._indicators.length > 0 &&
                  indicatorDialog.form._indicators.length <
                    indicatorDialog.indicatorOptions.length
                "
                @change="chooseAll('indicator')"
              ></el-checkbox>
              <hite-checkbox-group
                v-model="indicatorDialog.form._indicators"
                @change="checkIndicator"
              >
                <hite-checkbox
                  :label="item.value"
                  v-for="item in indicatorDialog.indicatorOptions"
                  :key="item.value"
                >
                  <span class="checkbox-label" :title="item.label">{{
                      item.label
                    }}</span>
                </hite-checkbox>
              </hite-checkbox-group>
            </div>
          </hite-form-item>
        </hite-form>
      </div>
      <div
        v-if="!ifDetailMode"
        slot="footer"
        class="dialog-footer"
        v-loading="indicatorDialog.loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="closeIndicatorDialog"
        >取消
        </hite-button
        >
        <hite-button
          :loading="indicatorDialog.cfmBtnLoading"
          @click="updateIndicator"
        >保存
        </hite-button
        >
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped>
.northInterface-detail {
  .northInterface-form-item {
    ::v-deep {
      .el-form-item__content {
        line-height: 32px;

        .ips-wrapper {
          .native-input {
            height: 30px;
          }

          .dot {
            height: 30px;
          }
        }
      }
    }
  }

  .interface-number {
    width: 100%;

    ::v-deep {
      .el-input__inner {
        text-align: left;
      }
    }
  }

  .method-body {
    border: 1px solid var(--basic-border-color);
    border-radius: 4px;
    border-top-left-radius: 0;
    padding: 8px 14px 3px 0;
  }

  .tree-wrapper {
    border: 1px solid var(--basic-border-color);
    border-radius: 4px;
    padding: 8px;

    ::v-deep {
      .custom-tree-node {
        height: 32px;
        line-height: 32px;

        .node-label {
          display: inline-block;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          vertical-align: middle;
        }

        .row-permission {
          margin-left: 15px;
        }
      }
    }
  }
}

.checkbox-group-wrapper {
  line-height: 22px;
  background: var(--select-el-tag_bg);
  padding: 4px 8px;

  .hite-check-group {
    white-space: normal;
  }

  .el-checkbox {
    display: inline-flex;
    justify-content: flex-start;
    align-items: center;

    ::v-deep {
      .checkbox-label {
        display: inline-block;
        width: 210px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }
}

::v-deep {
  .el-tabs.el-tabs--top {
    .el-tabs__header {
      margin-bottom: 0;
      border-bottom: none;
    }
  }

  .el-tabs--card > .el-tabs__header .el-tabs__item.is-active {
    border-bottom-color: var(--basic-bg-color) !important;
  }

  .hite-form .el-form-item {
    padding-right: 16px !important;

    .el-textarea .el-textarea__inner {
      padding: 5px 12px;
    }
  }
}
</style>

<style lang="scss">
.indicator-dialog {
  .dialog-wrapper {
    padding: 25px 5px 20px 29px !important;
    overflow: hidden;
  }
}
</style>
