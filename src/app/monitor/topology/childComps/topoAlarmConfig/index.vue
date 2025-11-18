<template>
  <div>
    <!-- -->
    <hite-dialog
      title="拓扑图告警设置"
      :visible.sync="dialogVisible"
      width="1100px"
      @close="dialogVisible = false"
    >
      <hite-form
        class="topo-alarm-set"
        label-position="right"
        label-width="80px"
        ref="form"
        :model="forms"
      >
        <header class="tip">
          <i style="color: #39adff" class="el-icon-info"></i>
          系统设置的告警类型与显示等级配置会影响当前拓扑图展示：
          1.设备图元与链路的告警 2.拓扑图默认告警列表数据
          3.拓扑图左侧导航栏中的告警统计
          添加自定义标签可以新增一个拓扑图告警列表页，展示配置的内容
        </header>

        <section class="system-config alarm-config">
          <header class="title">
            <span class="text">系统设置</span>
            <span v-if="forms.dataArray.length < 4" class="button border"
              @click="clickRow('+', forms.dataArray.length)"
            >
              <i class="el-icon-plus"></i>
              自定义标签
            </span>
          </header>
          <section class="alarm-effect">
            <span class="alarm-label">告警效果： </span>
            <hite-radio-group
              v-model="stateTopoConfig.alarmEffect"
              @change="alarmEffectChange"
            >
              <hite-radio label="bubble">气泡</hite-radio>
              <hite-radio label="breathe">动画闪烁</hite-radio>
            </hite-radio-group>
          </section>
          <section class="alarm-level">
            <hite-row>
              <hite-col :span="10">
                <span class="alarm-label">显示等级： </span>
                <AlarmLevelSlider style="margin-left: 7px;" class="system-alarm-level-slider"
                  key="alarm-config-slider"
                  @change="alarmLevelChange"
                  :alarmLevel="stateTopoConfig.alarmLevel"
                />
              </hite-col>
              <hite-col style="position: relative; left: 12px;" :span="14">
                <span class="alarm-label">告警类型： </span>
                <hite-checkbox-group v-model="stateTopoConfig.alarmType" class="alarm-type">
                  <hite-checkbox
                    v-for="item in stateTopoConfig.alarmTypeOptions"
                    :key="item.name"
                    :label="item.name"
                    :disabled="item.disabled"
                  >
                    {{ item.label }}
                  </hite-checkbox>
                </hite-checkbox-group>
              </hite-col>
            </hite-row>
          </section>
        </section>
        <hite-row
          class="topo-alarm-set-row alarm-custom-config"
          v-for="(form, index) in forms.dataArray"
          :key="index"
        >
          <p class="alarm-title">自定义标签</p>
          <hite-col :span="10">
            <hite-form-item
              label="标题名称"
              :prop="`dataArray.${index}.title`"
              :rules="rules.title"
            >
              <hite-input v-model="form.title" :maxlength="8" />
            </hite-form-item>
            <div class="alarm-level-row">
              <span class="alarm-label">显示等级</span>
              <span class="alarm-slider">
                <AlarmLevelSlider class="system-alarm-level-slider"
                  @change="(val) => dataArrayLevelChange(form, val)"
                  :alarmLevel="alarmArrayToNumber(form.alarmLevel)"
                />
              </span>
            </div>
          </hite-col>
          <hite-col :span="14">
            <hite-form-item label="告警状态">
              <hite-radio-group
                v-model="form.alarmStatus"
                :options="[
                  { label: '全部', value: '' },
                  { label: '当前告警', value: 'ALARM' },
                  { label: '历史告警', value: 'RECOVER' },
                ]"
              />
            </hite-form-item>
            <hite-form-item class="form-item-alarm-type" label="告警类型">
              <hite-checkbox-group v-model="form.alarmType">
                <hite-checkbox key="offline" label="offline"
                  >离线告警</hite-checkbox
                >
                <hite-checkbox key="perf" label="perf">性能告警</hite-checkbox>
                <hite-checkbox key="syslog" label="syslog"
                  >Syslog告警</hite-checkbox
                >
                <hite-checkbox key="trap" label="trap">Trap告警</hite-checkbox>
                <hite-checkbox key="ip" label="ip">IP告警</hite-checkbox>
              </hite-checkbox-group>
            </hite-form-item>
          </hite-col>
          <div class="operate-btn">
            <i
              class="add-row el-icon-delete"
              @click="clickRow('-', index)"
            ></i>
          </div>
        </hite-row>
      </hite-form>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisible = false" type="plain"
          >取消</hite-button
        >
        <hite-button @click="confirm">确认</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.topo-alarm-set {
  padding: 15px;
  position: relative;
  &-row {
    &:last-child {
      border: none;
    }
    border-bottom: 1px solid var(--basic-border-color);
    padding-bottom: 5px;
    margin-bottom: 10px;
  }
  .operate-btn {
    position: absolute;
    top: 10px;
    right: 16px;
    .add-row {
      height: 32px;
      width: 32px;
      line-height: 32px;
      color: var(--basic-font-color);
      font-weight: 600;
      text-align: center;
      font-size: 14px;
      border-radius: 4px 4px 4px 4px;
      border: 1px solid var(--basic-border-color);
      cursor: pointer;
      color: #39adff
    }
  }
  .tip {
    padding: 4px;
    padding-left: 16px;
    padding-right: 16px;
    line-height: 22px;
    background-color: rgba(20, 137, 244, 0.1);
    color: var(--basic-font-color);
    border-radius: 4px;
  }
  .alarm-config {
    margin-top: 10px;
    padding: 16px;
    height: 128px;
    padding-left: 30px;
    background: var(--basic-bg-grey-color);
    border-radius: 4px 4px 4px 4px;
    .alarm-label {
      color: var(--basic-font-color);
    }
    .title {
      display: flex;
      justify-content: space-between;
      .text {
        color: var(--basic-font-color);
        font-weight: bold;
      }
      .button {
        &.border {
          border-radius: 4px;
          border: 1px solid #d9d9d9;
          color: var(--basic-font-color);
        }
        padding: 4px 8px;
        cursor: pointer;
        i {
          color: #39adff;
        }
      }
    }
    .alarm-level {
      margin-top: 10px;
    }
    .alarm-type {
      display: inline-block;
      color: var(--basic-font-color);
      ::v-deep {
        .el-checkbox__label {
          color: var(--basic-font-color);
        }
      }
    }
  }
  .alarm-custom-config {
    &:nth-child(3) {
      // 这是第一个系统默认的告警配置，不显示
      display: none;
    }
    color: var(--basic-font-color);
    margin-top: 10px;
    padding-top: 12px;
    padding-left: 16px;
    height: 128px;
    background: var(--basic-bg-grey-color);
    border-radius: 4px 4px 4px 4px;
    border-bottom: none;
    .alarm-title {
      font-weight: bold;
      margin-bottom: 10px;
      margin-left: 16px;
    }
    .alarm-level-row {
      margin-top: 20px;
      margin-left: 14px;
    }
    .alarm-slider {
      margin-left: 24px;
    }
    ::v-deep {
      .el-checkbox__label {
        color: var(--basic-font-color);
      }
    }
  }
}

.form-item-alarm-type {
  ::v-deep {
    .el-checkbox-group {
      display: flex;
      flex-wrap: wrap;
      .el-checkbox {
        line-height: 32px;
      }
    }
  }
}

.system-alarm-level-slider {

}
</style>
