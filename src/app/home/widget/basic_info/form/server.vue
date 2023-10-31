<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="120px"
    ref="form"
    class="content-form"
  >
    <main class="content">
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="资源名称" prop="resourceId">
            <resource-select
              v-model="settingData.resourceId"
              :meta="'Resource'"
              :readonly="true"
            ></resource-select>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="资源类型">
            <resource-meta
              v-model="settingData.resourceClass"
              :root="root"
              disabled
            ></resource-meta>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="管理IP">
            <span>192.168.200.34</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="厂商">
            <span>联想</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="操作系统">
            <span>Linux 7</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="型号">
            <span>ThinkSystem HR650x</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="运行时长">
            <span>321天4小时2分</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="序列号">
            <span>2312425123sadf23123</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="运行状态">
            <div class="alarm">
              <div class="alarm-level online">在线</div>
            </div>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="实时告警">
            <div class="alarm">
              <div class="alarm-level urgency">1</div>
              <div class="alarm-level senior">3</div>
              <div class="alarm-level lurgency">1</div>
              <div class="alarm-level general">0</div>
              <div class="alarm-level hint">1</div>
            </div>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="MAC地址">
            <span>00:22:46:50:e1:0d</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="24">
          <hite-form-item label="系统描述">
            <div class="mul-line-text">
              inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep 3 04:10:44
              EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep
              3 04:10:44 EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1
              SMP Thu Sep 3 04:10:44 EDT 2009 i686
            </div>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </main>
  </hite-form>
</template>
<script>
import ResourceSelect from "@/app/components/resource/select/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";

export default {
  name: "serverForm",
  components: {
    ResourceSelect,
    resourceMeta,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      root: "",
      form: {
        label: '',
        ip: '',
        manufacturer: '',
        os: '',
        model: '',
        upTime: '',
        serialNumber: '',
        mac: '',
        systemDesc: '',
        alarmList: []
      },
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {},
    repaitTable() {},
  },
};
</script>
<style lang="scss" scoped>
  .el-form-item {
    ::v-deep {
      .el-form-item__content {
        .mul-line-text {
          display: inline-block;
          color: var(--basic-font-color);
        }
      }
    }
  }

  .alarm {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .alarm-level {
      position: relative;
      padding-left: 14px;
      padding-right: 10px;
      color: var(--basic-font-color);
      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      &.urgency {
        &::before {
          background: #F84040;
        }
      }
      &.senior {
        &::before {
          background: #AC2DE9;
        }
      }
      &.lurgency {
        &::before {
          background: #F88240;
        }
      }
      &.general {
        &::before {
          background: #F2EB40;
        }
      }
      &.hint {
        &::before {
          background: #44B2FF;
        }
      }
      &.online {
        &::before {
          background: #339F28;
        }
      }
      &.offline {
        &::before {
          background: #EC3F3F;
        }
      }
      &.unknown {
        &::before {
          background: #D9D9D9;
        }
      }
    }
  }
</style>
