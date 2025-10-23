<template>
  <div class="container offlineRule-container">
    <left-right-template :leftWidth="230" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-count-tree :nodeClick="moNodeClick" ref="resourceTree" @getFirstAbstractionNode="getFirstAbstractionNode" />
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="main-mask" v-if="noRule">
          <p>没有离线规则</p>
        </div>
        <div class="right-top">
          <el-select v-model="form.id" v-show="mode === 'review'" placeholder="请选择" style="width:360px" class="hite-select" popper-class="hite-select-popper" @change="offlineRuleChange">
            <el-option v-for="item in offlineRuleOptions" :key="item.value" :value="item.value" :label="item.label">
              <span>{{ item.label }}</span>
            </el-option>
          </el-select>
          <!-- </div> -->
          <div class="btns-wrapper" style="margin-bottom: 0px;">
            <hite-button key="button1" v-show="mode == 'add' || mode == 'edit'" @click="goBack">返回</hite-button>
            <hite-button key="button2" v-show="mode == 'add' || mode == 'edit'"
              @click="saveOfflineRule" :disabled="mode == 'edit' && !unsave">保存</hite-button>
            <hite-button key="button3" class="to-add-btn" v-show="mode == 'review' || mode == 'edit'"
              @click="toAdd" permission="monitor:offlineRule:add">新增</hite-button>
            <hite-button key="button4" v-show="mode == 'review' && form.id != null"
              @click="toCopy" permission="monitor:offlineRule:add">复制</hite-button>
            <hite-button key="button5" v-show="mode == 'review' && form.id != null"
              @click="toEdit" permission="monitor:offlineRule:edit">编辑</hite-button>
            <hite-button key="button7" v-show="mode !== 'edit' && form.id != null && form.flag === '1'"
              @click="delOfflineRule" permission="monitor:offlineRule:del">删除</hite-button>
          </div>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form"
            class="content-form">
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="离线规则" prop="label">
                        <hite-input v-model="form.label" :placeholder="mode != 'review' ? '请输入' : ''"
                          :readonly="mode == 'review'"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="标记">
                        <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="离线告警等级" prop="alarmLevel">
                        <alarm-input  v-model="form.alarmLevel" :disabled="mode === 'review'" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="告警类型" prop="type">
                        <hite-select
                          v-model="form.type"
                          enum="monitor_detector_type"
                          disabled
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警延迟(次)">
                      <!-- <hite-select v-model="form.alarmDelayCount" :options="delayOptions" :disabled="mode === 'review'"></hite-select> -->
                      <el-input-number v-model="form.alarmDelayCount" :min="0" :max="30" :step="1" step-strictly controls-position="right" :disabled="mode === 'review'"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复延迟(次)" prop="recoverDelayCount">
                      <!-- <hite-select v-model="form.recoverDelayCount" :options="delayOptions" :disabled="mode === 'review'"></hite-select> -->
                      <el-input-number v-model="form.recoverDelayCount" :min="0" :max="30" :step="1" step-strictly controls-position="right" :disabled="mode === 'review'"></el-input-number>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称">
                      <hite-input v-model="form.messageFormat" :readonly="mode == 'review'" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                  <hite-row>
                    <hite-form-item label="描述">
                      <hite-input type="textarea" :rows="2" :placeholder="mode != 'review' ? '请输入' : ''"
                        v-model="form.description" :readonly="mode == 'review'">
                      </hite-input>
                    </hite-form-item>
                  </hite-row>
                  <hite-row v-if="mode == 'add' || mode == 'edit'">
                    <hite-col :span="24">
                      <hite-form-item label="">
                        <hite-tip>通配符：${告警规则}、${告警等级}、${告警类型}、${当前值}、${告警时间}、${IP}、${资源名称}</hite-tip>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="告警信息" name="2">
                <main class="content">
                  <hite-form-item v-if="showOffAlarmConfig" label="离线参数" prop="expressions">
                    <hite-filter-panel v-model="form.expressions" :readonly="mode === 'review'" :columns="[]" :level-limit="2" column-type="indicator" :meta="form.resourceClass" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                  </hite-form-item>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="恢复信息" name="3">
                <main class="content">
                  <hite-form-item label="恢复信息">
                    <hite-radio-group :value="false" :disabled="mode === 'review'">
                      <el-radio :label="false">不满足告警条件</el-radio>
                    </hite-radio-group>
                  </hite-form-item>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="通知方式" name="4">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                        <hite-select
                          v-model="form.noticeMethodId"
                          :options="noticeMethodOptions"
                          :disabled="mode === 'review'"
                          placeholder="请选择"
                          clearable
                          filterable
                          default-first-option
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="复制模板" :visible.sync="copyVisible" width="560px" @close="closeCopyDialog">
      <div class="dialog-wrapper">
        <hite-form :model="copyForm" :rules="copyRules" label-position="left" label-width="80px" ref="copyForm"
          class="dialog-form">
          <hite-row>
            <hite-form-item label="监控模板" prop="label">
              <hite-input v-model="copyForm.label" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeCopyDialog">取消</hite-button>
        <hite-button @click="confirmCopy">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="meta_class_resource" @beep="getResourceTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.offlineRule-container {

  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }

  .menuSideTop {
    // width: 259px;
    height: 48px;
    background: #3a5a98;
    border-radius: 0px 0px 0px 0px;
    opacity: 1;

    font-size: 14px;
    font-weight: 400;
    color: #ffffff;
    line-height: 22px;
    padding-top: 11px;
    padding-left: 24px;
  }

  .right-top {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 6px;

    .select-template {
      display: flex;
      justify-content: flex-start;
      padding-right: 18px;
      padding-left: 18px;

      label {
        white-space: nowrap;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        line-height: 32px;
        height: 32px;
        margin-right: 8px;
      }
    }
  }

  .right-side {
    overflow: visible !important;
  }

  .rightsideCollapseBody {
    position: relative;

    .simple-filter-panel {
      width: 100%;
      display: flex;
    }
  }

  .main-mask {
    position: absolute;
    left: 0px;
    top: -16px;
    z-index: 999;
    width: calc(100% + 6px);
    height: calc(100% + 16px);
    background-color: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;

    p {
      font-size: 20px;
      color: #909399;
    }
  }

  .right-flexible-wrapper {
    .common-level-radios {
      justify-content: flex-start;
    }
    .urgency {
      color: #F84040;
    }

    .senior {
      color: #AC2DE9;
    }

    .lurgency {
      color: #F88240;
    }

    .general {
      color: #F2EB40;
    }

    .hint {
      color: #44B2FF;
    }
  }

  .to-add-btn {
    z-index: 999;
  }
}

.newAlarmRule-container {

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}

.iconfont-star-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  left: 7px;
}
::v-deep {
  .iconfont-star {
    color: #39ADFF !important;
    font-size: 16px;
  }
}
</style>
<style lang="scss">

.rule-select {
  .urgency {
    color: #F84040;
  }

  .senior {
    color: #AC2DE9;
  }

  .lurgency {
    color: #F88240;
  }

  .general {
    color: #F2EB40;
  }

  .hint {
    color: #44B2FF;
  }
}</style>
