<template>
  <div class="alarm-detail-form">
    <hite-scroll-box :isShowToTopBtn="false" :isShowToBottomBtn="false">
      <template v-if="!hideMap.messageBtn" slot="suspension-before">
        <div
          class="leave-message-entry-container"
          v-permission="['monitor:alarm:message']"
        >
          <hite-tooltip
            :value="showLeaveMessageTooltip"
            popper-class="leave-message-tooltip"
            placement="top-end"
            trigger="click"
            :manual="true"
            :visible-arrow="false"
          >
            <div slot="content" class="leave-message-content">
              <div class="leave-message-container">
                <div class="leave-message-title-container">
                  <div class="leave-message-title">留言</div>
                  <div
                    class="leave-message-close-btn"
                    @click="showLeaveMessageTooltip = false"
                  >
                    <i class="iconfont">&#xe62f;</i>
                  </div>
                </div>
                <hite-form
                  :model="confirmForm"
                  :rules="confirmRules"
                  label-position="right"
                  label-width="65px"
                  ref="confirmForm"
                  class="leave-message-entry-form"
                >
                  <hite-form-item label="留言" prop="confirmInfo">
                    <hite-input
                      v-model="confirmForm.confirmInfo"
                      placeholder="请输入"
                      type="textarea"
                      maxlength="255"
                      :rows="3"
                    ></hite-input>
                  </hite-form-item>
                  <hite-form-item
                    label="文件"
                    prop="fileCode"
                    style="margin-bottom: 3px"
                  >
                    <a
                      class="upload-file"
                      style="color: #46a0fc; line-height: 32px"
                      @click="uploadFile"
                      >点击上传</a
                    >
                    <form ref="fileform" style="display: none">
                      <input type="file" ref="fileInput" @change="fileChange" />
                    </form>
                    <div class="file-list-container">
                      <div
                        class="file-list"
                        v-if="
                          confirmForm.fileCode != null &&
                          confirmForm.fileCode != ''
                        "
                      >
                        <i class="el-icon-document"></i>
                        <hite-tooltip
                          :content="confirmForm.fileName"
                          effect="dark"
                          placement="top"
                        >
                          <span class="file-name">{{
                            confirmForm.fileName
                          }}</span>
                        </hite-tooltip>
                        <i class="file-success iconfont">&#xe63a;</i>
                        <i class="file-remove iconfont" @click="removeFile"
                          >&#xe62f;</i
                        >
                      </div>
                    </div>
                  </hite-form-item>
                </hite-form>
                <div class="leave-message-footer">
                  <hite-button
                    type="default"
                    @click="showLeaveMessageTooltip = false"
                    >取消</hite-button
                  >
                  <hite-button @click="confirmAlarm">确定</hite-button>
                </div>
              </div>
            </div>
            <div
              class="leave-message-entry-wrapper"
              @click="openLeaveMessageTooltip"
            >
              <div class="leave-message-entry" title="留言">
                <i class="iconfont">&#xe6a4;</i>
              </div>
            </div>
          </hite-tooltip>
        </div>
      </template>
      <section class="main-collapse-wrapper">
        <div v-if="isShowBtns" class="btns-wrapper">
          <hite-button key="back" @click="goback">返回</hite-button>
          <hite-button
            key="confirm"
            @click="ensureAlarm"
            permission="monitor:alarm:recover"
            v-if="form.alarmStatus === 'ALARM'"
            >确认</hite-button
          >
          <hite-button
            v-if="form.alarmType === 'storm'"
            key="storm"
            type="primary"
            @click="showStormAlarmPlay"
            >风暴播放</hite-button
          >
          <hite-button
            key="snapshot"
            type="primary"
            @click="showSnapshotData"
            v-if="form.alarmType == 'perf' && snapshotData"
            >快照数据</hite-button
          >
          <hite-button
            key="playVideo"
            type="primary"
            @click="openVideoPlayDialog"
            v-if="form.alarmType == 'perf' && form.videoCode"
            >播放画面</hite-button
          >
          <hite-button
            key="trapRule"
            type="primary"
            @click="openTrapRuleDialog"
            v-if="form.alarmType == 'trap'"
            >{{ !noTrapRule ? "编辑" : "新增" }}Trap告警规则</hite-button
          >
          <hite-button
            key="faReport"
            @click="goFaReport(form.faReportId)"
            v-if="form.faReportId"
            >故障分析</hite-button
          >
          <hite-button key="searchKnowledge" @click="openSearchKbDialog()"
            v-permission="['knowledge:content:view']"
            >知识查询</hite-button
          >
          <hite-button key="addKnowledge" @click="openAddKbDialog()"
            v-permission="['knowledge:content:view']"
            >新增知识</hite-button
          >
        </div>
        <detail-ip
          v-if="form.alarmType == 'ip'"
          ref="detail"
          :hideMap="hideMap"
        />
        <detail-perf
          v-else-if="form.alarmType == 'perf'"
          ref="detail"
          :hideMap="hideMap"
          @refreshAlarmStatus="refreshAlarmStatus"
        />
        <detail-storm
          v-else-if="form.alarmType == 'storm'"
          ref="detail"
          :hideMap="hideMap"
          :id="form.id"
        />
        <detail-syslog
          v-else-if="form.alarmType == 'syslog'"
          ref="detail"
          :hideMap="hideMap"
        />
        <detail-trap
          v-else-if="form.alarmType == 'trap'"
          ref="detail"
          :hideMap="hideMap"
        />
        <template v-else-if="form.alarmType == OFFLINE_ALARM_TYPE">
          <detail-trap
            v-if="form.dataSource.alarmSource == TRAP_ALARM_SOURCE"
            ref="detail"
            :hideMap="hideMap"
          />
          <detail-perf
            v-else-if="form.dataSource.alarmSource == OFFLINE_ALARM_SOURCE"
            ref="detail"
            :hideMap="hideMap"
          />
        </template>
      </section>
    </hite-scroll-box>
    <hite-dialog
      class="common-dialog alarm-detail-kb-dialog"
      :visible.sync="addKbData.addkbFormVisible"
      title="新增知识"
      width="65%"
      top="9vh"
      :show-close="true"
      :before-close="closeAddKbDialog"
      @close="closeAddKbDialog"
    >
      <div class="dialog-wrapper" v-loading="addKbData.addKbFormLoading">
        <hite-form
          ref="addkbForm"
          label-width="75px"
          :model="addKbData.addkbForm"
          :rules="addKbData.addkbFormRules"
          style="padding: 5px 8px 5px 10px"
        >
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <el-row class="first-row">
                <el-col :span="12">
                  <hite-form-item label="知识名称" prop="label">
                    <hite-input
                      v-model="addKbData.addkbForm.label"
                      maxlength="50"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="标记" prop="flag">
                    <hite-select
                      v-model="addKbData.addkbForm.flag"
                      enum="system_flag"
                      disabled
                    ></hite-select>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="知识分类" prop="categoryId">
                    <hite-cascader
                      v-model="addKbData.addkbForm.categoryId"
                      :options="addKbData.categoryOptions"
                      :props="addKbData.categoryProps"
                      :show-all-levels="false"
                      fold-on-change
                    >
                    </hite-cascader>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="标签" prop="tags">
                    <hite-select
                      v-model="addKbData.addkbForm.tags"
                      :options="addKbData.tagOptions"
                      vDomKey="tags"
                      multiple
                      filterable
                      allow-create
                      default-first-option
                    ></hite-select>
                  </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      type="textarea"
                      :rows="2"
                      v-model="addKbData.addkbForm.description"
                      maxlength="500"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </el-col>
              </el-row>
            </hite-collapse-item>
            <hite-collapse-item
              title="知识配置"
              name="2"
              v-loading="addKbData.tinymceLoading"
              element-loading-text="加载中"
            >
              <el-row class="first-row">
                <el-col :span="24">
                  <hite-form-item label="内容" prop="originalContent">
                    <tinymce
                      v-if="addKbData.addkbFormVisible"
                      :height="300"
                      v-model="addKbData.addkbForm.originalContent"
                      @load-finish="tinymceLoadFinish"
                    />
                  </hite-form-item>
                </el-col>
              </el-row>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
        v-loading="addKbData.addKbFormLoading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="closeAddKbDialog">取消</hite-button>
        <hite-button :loading="addKbData.btnLoading" @click="confirmAddKbDialog"
          >确定</hite-button
        >
      </span>
    </hite-dialog>
    <hite-dialog
      title="提示"
      class="confirm-recover-dialog common-dialog"
      :visible.sync="confirmRecoverDialogVisible"
      width="420px"
      top="30vh"
      @close="closeConfirmRecoverDialog"
    >
      <div class="dialog-wrapper">
        <i class="el-icon-warning"></i>
        <div class="tip-words">确认恢复吗?</div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeConfirmRecoverDialog"
          >取消</hite-button
        >
        <hite-button
          :loading="handleConfirmDialogCfmLoading"
          @click="handleConfirmDialogCfm"
          >确定</hite-button
        >
      </div>
    </hite-dialog>
    <hite-dialog
      :title="(snapshotData && snapshotData.label + '-') + '快照数据'"
      :visible.sync="snapshotDataDialogVisible"
      width="80%"
      @close="closeSnapshotDataDialog"
    >
      <div class="dialog-wrapper" v-if="snapshotData">
        <snap-shot-form
          :data="snapshotData"
          v-if="snapshotData.type == 'struct'"
        ></snap-shot-form>
        <snap-shot-table
          :data="snapshotData"
          v-if="snapshotData.type == 'collection'"
        ></snap-shot-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSnapshotDataDialog"
          >取消</hite-button
        >
        <hite-button @click="closeSnapshotDataDialog">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="trap-rule-dialog"
      title="Trap告警规则"
      :visible.sync="trapRuleDialogVisible"
      width="1700px"
      @close="closeTrapRuleDialog"
    >
      <div
        class="dialog-wrapper"
        v-if="form.alarmType == 'trap'"
        v-loading="trapRuleDialogLoading"
      >
        <div class="container trapSettingEdit-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form
                :model="trapRuleForm"
                :rules="trapRuleRules"
                label-position="right"
                label-width="120px"
                ref="trapRuleForm"
                class="content-form"
              >
                <hite-collapse>
                  <hite-collapse-item title="基本信息" name="1">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警规则" prop="label">
                            <hite-input
                              v-model="trapRuleForm.label"
                              placeholder="请输入"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="标记">
                            <hite-select
                              :value="trapRuleForm.flag"
                              enum="system_flag"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警等级">
                            <alarm-input v-model="trapRuleForm.level" />
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警类型">
                            <hite-input value="Trap告警" disabled />
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="SNMP版本" prop="version">
                            <hite-select
                              v-model="trapRuleForm.version"
                              :options="snmpOptions"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="规则状态">
                            <hite-switch
                              :disabled="true"
                              v-model="trapRuleForm.enable"
                              active-text="启用"
                              inactive-text="停用"
                            >
                            </hite-switch>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="24">
                          <hite-form-item label="管理IP" prop="ip">
                            <hite-ip-range
                              v-model="ips"
                              :multiple="true"
                            ></hite-ip-range>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="告警信息" name="2">
                    <main class="content">
                      <hite-row v-if="trapRuleForm.version == 'V1'">
                        <hite-col :span="12">
                          <hite-form-item label="Trap类型">
                            <hite-select
                              v-model="trapRuleForm.trapType"
                              enum="generic_trap"
                              placeholder="请选择"
                              first
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="企业OID" prop="oid">
                            <hite-select
                              v-model="oids"
                              :options="oidOptions"
                              allow-create
                              filterable
                              default-first-option
                              multiple
                              placeholder="请选择"
                              @change="changeOidOptions"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row v-if="trapRuleForm.version == 'V1'">
                        <hite-col :span="12">
                          <hite-form-item
                            label="企业特征码"
                            prop="alarmSpecific"
                          >
                            <hite-input
                              v-model="trapRuleForm.alarmSpecific"
                              placeholder="请输入"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-form-item label="参数设置" prop="alarmConfig">
                          <hite-filter-panel
                            v-model="trapRuleForm.alarmConfig"
                            v-if="showfilterPanel"
                            :headerTitles="[
                              '参数',
                              'OID',
                              '比较符',
                              '阈值',
                              '关联条件',
                            ]"
                            columnType="input"
                          ></hite-filter-panel>
                        </hite-form-item>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="恢复信息" name="3">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="24">
                          <hite-form-item class="restore-custom-form-item" label="恢复方式" prop="restoreCustom">
                            <hite-checkbox :value="true" disabled>人工恢复</hite-checkbox>
                            <hite-checkbox class="custom-checkbox" v-model="trapRuleForm.restoreCustom">自定义</hite-checkbox>
                            <div class="timing-container">
                              <hite-checkbox v-model="trapRuleForm.timing">定时恢复</hite-checkbox>
                              <hite-tip v-if="trapRuleForm.timing">
                                注意：开启告警定时恢复后仅会对所选的告警规则生效
                              </hite-tip>
                            </div>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row
                        v-if="
                          trapRuleForm.version == 'V1' &&
                          trapRuleForm.restoreCustom
                        "
                      >
                        <hite-col :span="12">
                          <hite-form-item label="Trap类型">
                            <hite-select
                              v-model="trapRuleForm.restoreTrapType"
                              enum="generic_trap"
                              placeholder="请选择"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="企业OID" prop="oid">
                            <hite-select
                              v-model="restoreOids"
                              :options="restoreOidOptions"
                              allow-create
                              filterable
                              default-first-option
                              multiple
                              placeholder="请选择"
                              @change="changeRestoreOidOptions"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row
                        v-if="
                          trapRuleForm.version == 'V1' &&
                          trapRuleForm.restoreCustom
                        "
                      >
                        <hite-col :span="12">
                          <hite-form-item
                            label="企业特征码"
                            prop="restoreSpecific"
                          >
                            <hite-input
                              v-model="trapRuleForm.restoreSpecific"
                              placeholder="请输入"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-form-item
                          label="参数设置"
                          prop="restoreConfig"
                          v-if="trapRuleForm.restoreCustom"
                        >
                          <hite-filter-panel
                            v-model="trapRuleForm.restoreConfig"
                            v-if="showfilterPanel"
                            :headerTitles="[
                              '参数',
                              'OID',
                              '比较符',
                              '阈值',
                              '关联条件',
                            ]"
                            columnType="input"
                          ></hite-filter-panel>
                        </hite-form-item>
                      </hite-row>
                      <hite-row v-if="trapRuleForm.timing">
                        <hite-col :span="12">
                          <hite-form-item label="时间(小时)" prop="timeout">
                            <hite-input-number
                              v-model="trapRuleForm.timeout"
                              :max="168"
                              :min="1"
                              :controls="false"
                              placeholder="请输入"
                              style="width: 100%"
                            />
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="通知方式" name="4">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item
                            label="通知方式名称"
                            prop="noticeMethodId"
                            key="noticeMethodId"
                          >
                            <hite-select
                              v-model="trapRuleForm.noticeMethodId"
                              :options="noticeMethodOptions"
                              placeholder="请选择"
                              clearable
                              filterable
                              default-first-option
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警驱动">
                            <hite-select
                              v-model="trapRuleForm.alarmEvent"
                              enum="monitor_trap_handler"
                              placeholder="请选择"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row v-if="trapRuleForm.restoreCustom">
                        <hite-col :span="12">
                          <div style="height: 1px"></div>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="恢复驱动">
                            <hite-select
                              v-model="trapRuleForm.restoreEvent"
                              enum="monitor_trap_handler"
                              placeholder="请选择"
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                </hite-collapse>
              </hite-form>
            </section>
          </section>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTrapRuleDialog"
          >取消</hite-button
        >
        <hite-button @click="saveTrapRule">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="告警确认"
      :visible.sync="dialogEnsureVisible"
      width="600px"
      @close="closeEnsure"
    >
      <hite-form
        :model="ensureForm"
        :rules="ensureRules"
        label-position="right"
        label-width="100px"
        ref="ensureForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item
          label="再次告警提醒"
          prop="delay"
          v-if="form.alarmType !== 'storm'"
        >
          <hite-radio-group
            v-model="ensureForm.delayTime"
            :options="delayTimeOptions"
          >
          </hite-radio-group>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmData.confirmInfo">
          <hite-input
            v-model="ensureForm.confirmData.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="1000"
            :rows="4"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEnsure">取消</hite-button>
        <hite-button @click="confirmEnsureAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper
      v-if="isBeeper && this.form.alarmStatus === 'ALARM'"
      type="timer"
      :timeout="1"
      @beep="refreshDuration"
    ></hite-beeper>
    <video-play-dialog
      v-if="videoDialogCfg.visible"
      :visible="videoDialogCfg.visible"
      :code="form.videoCode"
      @close="closeVideoPlayDialog"
    />
  </div>
</template>

<script src="./form.js"></script>

<style lang="scss" scoped>
.alarm-detail-form {
  height: 100%;
}

.main-collapse-wrapper {
  .main-content {
    ::v-deep .hite-collapse {
      .el-collapse-item {
        min-width: 1260px;
        &.fishbone-collapse-item {
          ::v-deep .el-collapse-item__content {
            padding-bottom: 0;
          }
          .fishbone-box {
            height: 351px;
            .fishbone {
              width: 1268px;
              height: 351px;
              margin: 0 auto;
              overflow-y: hidden;
              position: relative;
              .fishbone-add-kb {
                position: absolute;
                top: 133px;
                right: 55px;
                cursor: pointer;
              }
              .fishbone-kb-search {
                position: absolute;
                top: 79px;
                right: 10px;
                cursor: pointer;
              }

              .fishbone-data-item {
                width: 192px;
                position: absolute;
                .fishbone-data-item-text {
                  position: relative;
                  .fishbone-data-item-text-icon {
                    width: 194px;
                    height: 36px;
                  }
                  .fishbone-data-item-text-content {
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 194px;
                    height: 22px;
                    font-size: 14px;
                    font-weight: 400;
                    color: #39adff;
                    line-height: 22px;
                    text-align: center;
                    cursor: pointer;
                    &.current {
                      color: var(--basic-font-color);
                      cursor: default;
                    }
                  }
                }
                .fishbone-line-unrecover-div {
                  position: absolute;
                  width: 20px;
                  height: 20px;
                  animation: wheel-rotate 2s linear infinite;
                }

                &.fishbone-data-item-top {
                  top: 70px;
                  .fishbone-data-item-line {
                    width: 38px;
                    height: 67px;
                    margin-left: 94px;
                    margin-top: -1px;
                    position: relative;
                    .fishbone-line-unrecover-div {
                      bottom: -3px;
                      right: -4px;
                      // bottom: 0;
                      // right: 0;
                      // transform: translate(3.9px, 3px);
                      // transform: translate(100%, -100%);
                    }
                  }
                  .fishbone-data-item-text {
                    margin-top: 1px;
                  }
                }
                &.fishbone-data-item-bottom {
                  top: 160px;
                  .fishbone-data-item-line {
                    width: 37px;
                    height: 67px;
                    margin-left: 96px;
                    position: relative;
                    .fishbone-line-unrecover-div {
                      top: -4px;
                      right: -3px;
                      // top: 0;
                      // right: 0;
                      // transform: translate(3.5px, -3.5px);
                      // transform: translate(100%, -100%);
                    }
                  }
                  .fishbone-data-item-text {
                    margin-top: -1px;
                  }
                }
              }
              .more-symbol-wrapper {
                position: absolute;
                top: 163.5px;
                left: 298px;
                color: #656565;
                display: flex;
                justify-content: flex-start;
                align-items: center;
                .more-symbol {
                  width: 4px;
                  height: 4px;
                  box-sizing: content-box;
                  background: #656565;
                  // border-radius: 0px 0px 0px 0px;
                  border-radius: 50%;
                  border: 1px solid #e9ecf1;
                  &:nth-child(n + 2) {
                    margin-left: 3px;
                  }
                }
              }
              .to-more-page {
                position: absolute;
                top: 155px;
                left: 108px;
                font-size: 14px;
                font-weight: 400;
                z-index: 99;
                line-height: 26px;
                padding: 0 4px;
              }
            }
          }

          @keyframes wheel-rotate {
            from {
              transform: rotate(0);
            }
            to {
              transform: rotate(-360deg);
            }
          }
        }
        .setting-form-item .el-form-item__content {
          display: flex;
          align-items: center;
        }
      }
    }
  }
}
.input-span {
  ::v-deep .el-input__inner {
    cursor: pointer;
  }
}

::v-deep .msg-container {
  padding: 24px 92px;
  .side-msg-container {
    .msg-head {
      display: flex;
      align-items: center;
      .confirm-file,
      .confirm-name {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        max-width: 150px;
      }
      .confirm-file {
        color: rgb(57, 173, 255);
        .confirm-file-title {
          color: var(--basic-font-color);
        }
      }
    }
    .msg-body .confirm-msg {
      word-break: break-all;
    }
  }

  .left-msg-container {
    width: 57%;
    margin-right: auto;
    .msg-head {
      padding-left: 56px;
      text-align: left;
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 22px;
      margin-bottom: 4px;
      justify-content: start;
      > span:nth-child(n + 2) {
        margin-left: 24px;
      }
    }
    .msg-body {
      display: flex;
      justify-content: flex-start;
      align-items: flex-start;
      .confirm-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        margin-right: 16px;
      }
      .confirm-msg {
        flex: 1;
        padding: 10px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 22px;
        word-wrap: break-word;
        text-align: left;
        background: rgba(173, 211, 255, 0.4);
        border-radius: 4px 4px 4px 4px;
      }
    }
  }
  .right-msg-container {
    width: 57%;
    margin-left: auto;
    .msg-head {
      padding-right: 56px;
      text-align: right;
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 22px;
      margin-bottom: 4px;
      justify-content: end;
      > span:not(:last-child) {
        margin-right: 24px;
      }
    }
    .msg-body {
      display: flex;
      justify-content: flex-end;
      align-items: flex-start;
      .confirm-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        margin-left: 16px;
      }
      .confirm-msg {
        flex: 1;
        padding: 10px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 22px;
        word-wrap: break-word;
        text-align: left;
        background: rgba(166, 166, 166, 0.2);
        border-radius: 4px 4px 4px 4px;
      }
    }
  }
}

::v-deep .no-data {
  padding-top: 8px;
  text-align: center;
  .no-data-text {
    height: 40px;
    line-height: 40px;
    color: var(--basic-font-color);
  }
}

.dialog-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.leave-message-entry-container {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  box-shadow: 0px 0px 16px 0px rgba(0, 0, 0, 0.16);
  background: #39adff;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  cursor: pointer;
  .leave-message-entry-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    .leave-message-entry {
      .iconfont {
        color: #ffffff;
        font-size: 23px;
      }
    }
  }
}

::v-deep .router-input {
  .el-input__inner,
  .el-input__inner[readonly] {
    color: #18afff;
    cursor: pointer;
  }
}
</style>

<style lang="scss">
.alarm-detail-kb-dialog {
  .el-row {
    padding-left: 38px;
  }
  .el-collapse-item__content {
    padding: 16px 0;
  }
}
.confirm-recover-dialog {
  .dialog-wrapper {
    color: var(--basic-font-color);
    display: flex;
    align-items: center;
    padding: 10px 24px;
    .el-icon-warning {
      color: #e6a23c;
      font-size: 24px;
    }
    .tip-words {
      margin-left: 12px;
    }
  }
}
.net-storm-card {
  position: relative;
  margin-bottom: 20px;
  padding-top: 20px;
  padding-bottom: 10px;
  padding-left: 10px;
  border: 1px solid var(--basic-border-color);
  border-radius: 4px;
  .title {
    position: absolute;
    top: -12px;
    left: 12px;
    background-color: var(--basic-bg-color);
  }
  //discusting
  .w95.el-input-number {
    width: 94%;
    float: right;
  }
}
div.leave-message-tooltip {
  border: none !important;
  padding: 0;
  background: transparent !important;
  box-shadow: none !important;
  .leave-message-content {
    box-shadow: var(--el-tooltip-box-shadow) !important;
    padding: 0px 8px;
    background: var(--alarm-detail-message-tooltip-bg) !important;
    color: var(--basic-font-color) !important;
    width: 584px;
    position: relative;
    right: 0px;
    box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.16);
    border-radius: 8px;

    .leave-message-container {
      .leave-message-title-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 30px;
        line-height: 30px;
        .leave-message-title {
          font-size: 14px;
          font-weight: 600;
        }
        .leave-message-close-btn {
          cursor: pointer;
          .iconfont {
            font-size: 13px;
            color: var(--el-dialog__headerbtn-el-icon-color);
          }
        }
      }
      .leave-message-entry-form {
        background: var(--basic-bg-color);
        padding: 16px 8px 3px;
        border-radius: 4px;

        .el-form-item__content {
          display: flex;
          .upload-file {
            white-space: nowrap;
          }
        }
        .file-list-container {
          flex: 1;
          overflow: hidden;
          margin-left: 20px;
          .file-list {
            max-width: 100%;
            display: inline-flex;
            float: right;
            height: 32px;
            line-height: 32px;
            .el-icon-document {
              line-height: 32px;
            }
            .file-name {
              flex: 1;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
            }
            .file-success,
            .file-remove {
              font-size: 12px;
            }
            .file-success {
              display: inline-block;
              color: #52bc47;
            }
            .file-remove {
              display: none;
              color: #606266;
              cursor: pointer;
            }
            &:hover {
              .file-success {
                display: none;
              }
              .file-remove {
                display: inline-block;
              }
            }
          }
        }
      }
      .leave-message-footer {
        display: flex;
        justify-content: flex-end;
        height: 40px;
        line-height: 40px;
        align-items: center;
        .el-button {
          min-width: 56px !important;
        }
      }
    }
  }
}

.trap-rule-dialog {
  .restore-custom-form-item {
    .el-form-item__content {
      display: flex;
      align-items: center;
      height: 32px;
    }

    .custom-checkbox {
      margin-right: 30px;
    }
  }

  .timing-container {
    display: inline-flex;
    align-items: center;
    .alert-display {
      white-space: nowrap;
      flex: 1;
      margin-left: 8px;
      padding: 5px 8px;
    }
  }
}
</style>
