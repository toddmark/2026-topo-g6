<template>
  <div class="container trapSettingDetail-container">
    <hite-no-data v-if="status == 404" info="规则已删除!"></hite-no-data>
    <section class="main-collapse-wrapper" v-else>
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button v-if="!this.form.enable" key="edit" permission="monitor:logRule:edit" @click="goEdit">编辑</hite-button>
        <hite-button key="add" permission="monitor:logRule:add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          disabled
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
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
                    <hite-form-item label="告警等级">
                      <alarm-input  v-model="form.level" disabled/>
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
                        v-model="form.version"
                        :options="snmpOptions"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch v-model="form.enable"
                        active-text="启用"
                        inactive-text="停用"
                        disabled
                        >
                      </hite-switch>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="管理IP" prop="ip">
                      <hite-ip-range v-model="ips" :multiple="true" disabled></hite-ip-range>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警信息" name="2">
              <main class="content">
                <hite-row v-if="form.version == 'V1'">
                  <hite-col :span="12">
                    <hite-form-item label="Trap类型" prop="trapType">
                      <hite-select v-model="form.trapType" enum="generic_trap" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="oid">
                      <hite-select v-model="oids" :options="oidOptions" allow-create filterable default-first-option multiple disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.version == 'V1'">
                  <hite-col :span="12">
                    <hite-form-item label="企业特征码" prop="alarmSpecific">
                      <hite-input v-model="form.alarmSpecific" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="参数设置" prop="alarmConfig">
                    <hite-filter-panel v-model="form.alarmConfig" v-if="showfilterPanel" :headerTitles="['参数', 'OID', '比较符', '阈值', '关联条件']" columnType="input" readonly></hite-filter-panel>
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
                      <hite-checkbox class="custom-checkbox" v-model="form.restoreCustom" disabled>自定义</hite-checkbox>
                      <div class="timing-container">
                        <hite-checkbox v-model="form.timing">定时恢复</hite-checkbox>
                        <hite-tip v-if="form.timing">
                          注意：开启告警定时恢复后仅会对所选的告警规则生效
                        </hite-tip>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.version == 'V1' && form.restoreCustom">
                  <hite-col :span="12">
                    <hite-form-item label="Trap类型">
                      <hite-select v-model="form.restoreTrapType" enum="generic_trap" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="oid">
                      <hite-select v-model="restoreOids" :options="restoreOidOptions" allow-create filterable default-first-option multiple disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.version == 'V1' && form.restoreCustom">
                  <hite-col :span="12">
                    <hite-form-item label="企业特征码" prop="restoreSpecific">
                      <hite-input v-model="form.restoreSpecific" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="参数设置" prop="restoreConfig" v-if="form.restoreCustom">
                    <hite-filter-panel v-model="form.restoreConfig" v-if="showfilterPanel" :headerTitles="['参数', 'OID', '比较符', '阈值', '关联条件']" columnType="input" readonly></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
                <hite-row v-if="form.timing">
                  <hite-col :span="12">
                    <hite-form-item label="时间(小时)" prop="timeout">
                      <hite-input-number
                        v-model="form.timeout"
                        :max="168"
                        :min="1"
                        :controls="false"
                        placeholder="请输入"
                        style="width: 100%"
                        disabled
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
                    <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                      <hite-select
                        v-model="form.noticeMethodId"
                        :options="noticeMethodOptions"
                        placeholder="请选择"
                        disabled
                        clearable
                        filterable
                        default-first-option
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警驱动">
                      <hite-select v-model="form.alarmEvent" enum="monitor_trap_handler" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.restoreCustom">
                  <hite-col :span="12">
                    <div style="height: 1px;"></div>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复驱动">
                      <hite-select v-model="form.restoreEvent" enum="monitor_trap_handler" disabled></hite-select>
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

<script src="./trapSettingDetail.js">
</script>

<style lang="scss" scoped>
.trapSettingDetail-container {
  .level-radios {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    ::v-deep {
      .el-radio {
        margin-right: 0;
      }
    }
  }

  .urgency, .senior, .lurgency, .general, .hint {
    display: inline-block;
    padding: 0 16px;
    height: 24px;
    line-height: 24px;
    border-radius: 4px 4px 4px 4px;
    font-size: 14px;
    font-weight: 400;
  }
  .urgency {
    background: #F84040;
    color: #FFFFFF;
  }
  .senior {
    background: #AC2DE9;
    color: #FFFFFF;
  }
  .lurgency {
    background: #F88240;
    color: #FFFFFF;
  }
  .general {
    background: #F2EB40;
    color: #90793D;
  }
  .hint {
    background: #44B2FF;
    color: #FFFFFF;
  }

  .restore-custom-form-item {
    ::v-deep {
      .el-form-item__content {
        display: flex;
        align-items: center;
        height: 32px;
      }
    }
  }

  .custom-checkbox {
    margin-right: 30px;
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
