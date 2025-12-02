<template>
  <div class="container notice-method-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button v-if="ifShowEditBtn" key="edit" @click="goEdit" permission="monitor:noticeMethod:edit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          @click="save"
          :disabled="ifEditMode && !unsave"
          >保存</hite-button
        >
        <hite-button v-if="ifEditMode || ifDetailMode" key="add" @click="goAdd" permission="monitor:noticeMethod:add"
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
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="方式名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        :maxlength="50"
                        :placeholder="ifDetailMode? '': '请输入'"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      class="notice-method-form-item"
                      label="通讯方式"
                      prop="noticeMethod"
                    >
                      <el-checkbox-group v-model="form.noticeMethod">
                        <el-checkbox
                          v-for="item in noticeMethodOptions"
                          :label="item.value"
                          :key="item.value"
                          :disabled="item.disabled"
                          @change="
                            (...args) =>
                              handleNoticeMethodChange(item.value, ...args)
                          "
                          >{{ item.label }}</el-checkbox
                        >
                      </el-checkbox-group>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      class="notice-method-form-item"
                      label="管理状态"
                      prop="enable"
                    >
                      <hite-switch
                        v-model="form.enable"
                        :disabled="ifSystemFlag"
                        :active-value="true"
                        :inactive-value="false"
                        active-text="启用"
                        inactive-text="停用"
                      ></hite-switch>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="内容信息"
              name="2"
              element-loading-text="加载中"
            >
              <main class="content">
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="通知内容" prop="tags">
                      <el-tabs v-model="noticeTab" type="card">
                        <el-tab-pane
                          v-for="optValue in form.noticeMethod"
                          :key="optValue"
                          :name="optValue"
                        >
                          <span class="label__customize" slot="label">{{
                            noticeMethodOptMap[optValue].label
                          }}</span>
                          <div class="notice-method-body">
                            <el-row>
                              <el-col :span="24">
                                <hite-form-item
                                  label="恢复通知"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="recoverNotice"
                                >
                                  <hite-checkbox
                                    v-model="form.body[optValue].recoverNotice"
                                  ></hite-checkbox>
                                </hite-form-item>
                                <hite-form-item
                                  label="告警标题"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="alarmTitle"
                                >
                                  <hite-input
                                    v-model="form.body[optValue].alarmTitle"
                                    :maxlength="500"
                                    :placeholder="ifDetailMode? '': '请输入'"
                                  ></hite-input>
                                </hite-form-item>
                                <hite-form-item
                                  label="告警内容"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="alarmContent"
                                >
                                  <hite-input
                                    v-model="form.body[optValue].alarmContent"
                                    :maxlength="500"
                                    :placeholder="ifDetailMode? '': '请输入'"
                                    type="textarea"
                                    :autosize="{ minRows: 1 }"
                                  ></hite-input>
                                </hite-form-item>
                                <hite-form-item
                                  label="恢复标题"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="recoverTitle"
                                >
                                  <hite-input
                                    v-model="form.body[optValue].recoverTitle"
                                    :maxlength="500"
                                    :placeholder="ifDetailMode? '': '请输入'"
                                  ></hite-input>
                                </hite-form-item>
                                <hite-form-item
                                  label="恢复内容"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="recoverContent"
                                >
                                  <hite-input
                                    v-model="form.body[optValue].recoverContent"
                                    :maxlength="500"
                                    :placeholder="ifDetailMode? '': '请输入'"
                                    type="textarea"
                                    :autosize="{ minRows: 1 }"
                                  ></hite-input>
                                </hite-form-item>
                              </el-col>
                              <el-col :span="24" v-if="optValue === 'desk'">
                                <hite-form-item
                                  label="声音"
                                  class="notice-method-form-item"
                                  label-width="80px"
                                  key="voiceEnable"
                                >
                                  <hite-switch
                                    v-model="form.body[optValue].voiceEnable"
                                    :active-value="true"
                                    :inactive-value="false"
                                  ></hite-switch>
                                  <div v-if="form.body[optValue].audioType === CHOOSING_AUDIO" class="audition">
                                    <span
                                      class="btn"
                                      @click="handleAuditionClick(form.body[optValue].alarmAudio, optValue)"
                                      >试听</span
                                    >
                                    <audio
                                      v-if="form.body[optValue].alarmAudio != null && form.body[optValue].alarmAudio !== ''"
                                      :ref="'auditionAudio' + optValue"
                                      :loop="false"
                                      :src="'/static/media/alarm/' + form.body[optValue].alarmAudio"
                                      preload="auto"
                                    />
                                  </div>
                                </hite-form-item>
                              </el-col>
                              <template
                                v-if="
                                  optValue === 'desk' &&
                                  form.body[optValue].voiceEnable
                                "
                              >
                                <el-col :span="12">
                                  <hite-form-item
                                    label="音频类型"
                                    prop="audioType"
                                    label-width="80px"
                                  >
                                    <hite-radio-group
                                      v-model="form.body[optValue].audioType"
                                      :options="audioTypes"
                                      @change="(val) => handleAudioTypeChange({ val, optValue })"
                                    >
                                    </hite-radio-group>
                                  </hite-form-item>
                                </el-col>
                                <el-col :span="12" v-if="form.body[optValue].audioType === CHOOSING_AUDIO">
                                  <hite-form-item
                                    label="选择音频"
                                    prop="alarmAudio"
                                  >
                                    <hite-select
                                      v-model="form.body[optValue].alarmAudio"
                                      :options="audioOptions"
                                      :placeholder="
                                        ifDetailMode ? '' : '请选择'
                                      "
                                    ></hite-select>
                                  </hite-form-item>
                                </el-col>
                              </template>
                              <el-col :span="24" v-if="optValue === 'desk'">
                                <hite-form-item
                                  label="界面提示"
                                  label-width="80px"
                                  prop="tipEnable"
                                  key="tipEnable"
                                >
                                  <hite-switch
                                    v-model="form.body[optValue].tipEnable"
                                    :active-value="true"
                                    :inactive-value="false"
                                    active-text="打开"
                                    inactive-text="关闭"
                                  >
                                  </hite-switch>
                                  <div class="switch-desc">提示：通过网管界面右下角弹出告警提示</div>
                                </hite-form-item>
                              </el-col>
                              <el-col :span="24" v-if="optValue === 'desk'">
                                <hite-form-item
                                  label="系统提示"
                                  label-width="80px"
                                  prop="systemNotice"
                                  key="systemNotice"
                                >
                                  <hite-switch
                                    v-model="form.body[optValue].systemNotice"
                                    :active-value="true"
                                    :inactive-value="false"
                                    active-text="打开"
                                    inactive-text="关闭"
                                    @change="handleSystemNoticeChange"
                                  >
                                  </hite-switch>
                                  <div class="switch-desc">提示：通过操作系统的通知进行告警提示</div>
                                </hite-form-item>
                              </el-col>
                            </el-row>
                          </div>
                          <div class="tips">
                            <div class="tips-text">
                              <i class="el-icon-info"></i>
                              <div class="tips-word">
                                <span
                                  >通配符：${告警名称}、${告警时间}、${恢复时间}、${恢复原因}、${告警等级}、${告警类型}</span
                                >
                              </div>
                            </div>
                          </div>
                        </el-tab-pane>
                      </el-tabs>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24" v-if="noticeTab !== 'weChatBOT'">
                    <hite-form-item label="接收人员" key="receiverType">
                      <hite-radio-group
                        v-model="form.receiverType"
                        :options="receiverTypeOptions"
                        @change="handleReceiverTypeChange"
                      />
                    </hite-form-item>
                  </el-col>
                  <template v-if="form.receiverType === 1 && noticeTab !== 'weChatBOT'">
                    <el-col :span="12">
                      <hite-form-item label="账户" prop="accountIds">
                        <hite-select
                          v-model="form.accountIds"
                          :options="accountOptions"
                          :placeholder="ifDetailMode? '': '请选择'"
                          multiple
                          filterable
                          default-first-option
                        ></hite-select>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="账户组" prop="accountGroupIds">
                        <hite-select
                          v-model="form.accountGroupIds"
                          :options="accountGroupOptions"
                          :placeholder="ifDetailMode? '': '请选择'"
                          multiple
                          filterable
                          default-first-option
                        ></hite-select>
                      </hite-form-item>
                    </el-col>
                  </template>
                </el-row>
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
.notice-method-detail {
  .notice-method-form-item {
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
    margin-left: 5px;
    .btn {
      cursor: pointer;
    }
  }

  .notice-method-body {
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

  .switch-desc {
    display: inline-block;
    margin-left: 8px;
    position: relative;
    top: 1px;
    height: 32px;
    line-height: 32px;
    color: var(--el-radio-button__inner-color);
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
    border-bottom-color: var(--basic-bg-color)!important;
  }

  .hite-form .el-form-item {
    padding-right: 16px !important;
    .el-textarea .el-textarea__inner {
      padding: 5px 12px;
    }
  }

  .el-switch {
    width: 78px;
  }
}
</style>
