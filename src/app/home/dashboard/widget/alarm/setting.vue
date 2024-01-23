<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="115px" ref="form" class="content-form">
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
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="form.resourceId && form.resourceId.length == 1 && form.resourceId[0] === -1"
                        multiple
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="资源" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="root" multiple :show-para="true" @change="resourceIdChange"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="alarmLevel">
                      <hite-checkbox-group v-model="form.alarmLevel" class="alarmLevel-checkbox">
                        <hite-checkbox label="5"><span class="urgency">紧急</span></hite-checkbox>
                        <hite-checkbox label="4"><span class="senior">高级</span></hite-checkbox>
                        <hite-checkbox label="3"><span class="lurgency">普通</span></hite-checkbox>
                        <hite-checkbox label="2"><span class="general">警告</span></hite-checkbox>
                        <hite-checkbox label="1"><span class="hint">提示</span></hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="alarmType" class="alarm-type-label">
                      <hite-checkbox-group-enum v-model="form.alarmType" enum="monitor_detector_type" class="alarmType-checkbox-group">
                      </hite-checkbox-group-enum>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="最近恢复(小时)" :prop="form.showRecentRecoverInterval? 'recentRecoverInterval': ''">
                      <hite-input v-model="form.recentRecoverInterval" @keyup.native="focusValid($event)" :readonly="!form.showRecentRecoverInterval" @blur="blurValid($event)" placeholder="请输入">
                        <div class="append-icon" slot="append">
                          <hite-checkbox v-model="form.showRecentRecoverInterval" @change="showRecentRecoverIntervalChange"></hite-checkbox>
                        </div>
                      </hite-input>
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
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
.widgetDialog-container {
  .alarmLevel-checkbox {
    .el-checkbox {
      margin-right: 20px;
      &:last-of-type {
        margin-right: 0;
      }
    }
  }
  .main-collapse-wrapper .main-content .content {
    padding: 16px 20px 0px 20px;
  }
  .alarm-type-label {
    ::v-deep {
      .el-form-item__label {
        width: 80px !important;
      }
      .el-form-item__content {
        margin-left: 80px !important;
      }
    }
    .alarmType-checkbox-group {
      ::v-deep {
        .el-checkbox {
          margin-right: 10px;
        }
      }
    }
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
</style>