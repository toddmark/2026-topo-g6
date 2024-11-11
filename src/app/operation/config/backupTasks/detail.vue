<template>
  <div class="container backup-task-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode && !form.enable"
          permission="configBackup:rule:edit"
          key="edit"
          @click="goEdit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          @click="save"
          :loading="saving"
          :disabled="ifEditMode && !unsave"
          >保存</hite-button
        >
        <hite-button
          v-if="ifEditMode || ifDetailMode"
          permission="configBackup:rule:add"
          key="add"
          @click="goAdd"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          :disabled="ifDetailMode"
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
                    <hite-form-item label="任务名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        :maxlength="50"
                        :placeholder="ifDetailMode ? '' : '请输入'"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      class="backup-task-form-item"
                      label="管理状态"
                      prop="enable"
                    >
                      <hite-switch
                        v-model="form.enable"
                        :active-value="true"
                        :inactive-value="false"
                        active-text=""
                        inactive-text=""
                      ></hite-switch>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        :rows="3"
                        maxlength="255"
                        :placeholder="ifDetailMode ? '' : '请输入'"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="备份参数" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="备份周期" prop="cycle">
                      <hite-radio-group
                        class="cycle-type-radio-group"
                        v-model="form.cycle"
                        :options="cycleOptions"
                        @change="cycleChange"
                      >
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="范围" prop="time">
                      <div class="time">
                        <template
                          v-if="['day', 'week', 'month'].includes(form.cycle)"
                        >
                          <hite-select
                            v-if="'week' === form.cycle"
                            class="day-select"
                            v-model="form.dayOfWeek"
                            :options="daysOfWeekOptions"
                            first
                            key="dayOfWeek"
                          ></hite-select>
                          <hite-select
                            v-else-if="'month' === form.cycle"
                            class="day-select"
                            v-model="form.dayOfMonth"
                            :options="daysOfMonthOptions"
                            first
                            key="dayOfMonth"
                          ></hite-select>
                          <el-time-picker
                            v-model="form.time"
                            :picker-options="{
                              selectableRange: '00:00:00-23:59:59',
                            }"
                            format="HH:mm"
                            value-format="HH:mm"
                            :placeholder="ifDetailMode ? '' : '请选择时间'"
                          >
                          </el-time-picker>
                        </template>
                        <el-date-picker
                          v-else
                          v-model="form.time"
                          :picker-options="timePickerOptions"
                          type="datetime"
                          format="yyyy-MM-dd HH:mm"
                          value-format="yyyy-MM-dd HH:mm"
                          :placeholder="ifDetailMode ? '' : '请选择时间'"
                          class="time-picker"
                        >
                        </el-date-picker>
                      </div>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="存储周期" prop="validity">
                      <hite-select
                        v-model="form.validity"
                        :options="backupNumberOptions"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源参数" name="3">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="" prop="params">
                      <task-resource-table
                        v-model="form.params"
                        :disabled="ifDetailMode"
                        :ifShowSelection="!ifDetailMode"
                        :ifShowOperation="!ifDetailMode"
                        :originResourceIds="originResourceIds"
                        :showSelection="!ifDetailMode"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="备份推送" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="邮件推送" prop="receiver">
                      <hite-select
                        v-model="form.receiver"
                        :options="accountOptions"
                        :placeholder="ifDetailMode ? '' : '请选择'"
                        multiple
                        filterable
                        default-first-option
                        :disabled="ifDetailMode"
                      ></hite-select>
                    </hite-form-item> </hite-col
                ></hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
.backup-task-detail {
  .backup-task-form-item {
    ::v-deep {
      .el-form-item__content {
        line-height: 32px;
      }
    }
  }
  .audition {
    color: #39adff;
    display: inline-flex;
    height: 32px;
    align-items: center;
    .btn {
      cursor: pointer;
    }
  }

  .backup-task-body {
    border: 1px solid var(--basic-border-color);
    border-radius: 4px;
    border-top-left-radius: 0;
    padding: 8px 0 3px 0;
  }

  .tips {
    padding: 5px 16px;
    background: rgba(20, 137, 244, 0.1);
    border-radius: 4px;
    opacity: 1;
    margin-top: 8px;

    .tips-text {
      display: flex;
      font-size: 0;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 22px;

      .el-icon-info {
        color: #39adff;
        font-size: 14px;
        margin-top: 4px;
        margin-right: 4px;
      }

      .tips-word {
        font-size: 14px;
      }
    }
  }

  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .time-picker {
      flex: 1;
    }
    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
      .el-date-editor.el-input {
        width: 100%;
      }
    }
    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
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

  .el-collapse-item__content {
    padding-bottom: 10px !important;
  }
}

.cycle-type-radio-group {
  ::v-deep {
    .el-radio {
      height: 32px;
      line-height: 32px;
    }
  }
}

.day-select {
  margin-right: 10px;
}
</style>
