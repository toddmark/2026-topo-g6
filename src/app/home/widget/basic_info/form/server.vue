<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="120px"
    ref="form"
    class="content-form"
  >
    <main class="content">
      <table border="0" class="table">
        <tbody class="table-body">
          <tr class="tr">
            <th>资源名称</th>
            <el-tooltip effect="dark" :content="'赫思曼交换机_192.168.200.21'" placement="top-start">
              <td>赫思曼交换机_192.168.200.21</td>
            </el-tooltip>
            <th>资源类型</th>
            <el-tooltip effect="dark" :content="'赫思曼'" placement="top-start">
              <td>赫思曼</td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>管理IP</th>
            <el-tooltip effect="dark" :content="'192.168.200.34'" placement="top-start">
              <td>192.168.200.34</td>
            </el-tooltip>
            <th>厂商</th>
            <el-tooltip effect="dark" :content="'联想'" placement="top-start">
              <td>联想</td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>操作系统</th>
            <el-tooltip effect="dark" :content="'Linux 7'" placement="top-start">
              <td>Linux 7</td>
            </el-tooltip>
            <th>型号</th>
            <el-tooltip effect="dark" :content="'ThinkSystem HR650x'" placement="top-start">
              <td>ThinkSystem HR650x</td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>运行时长</th>
            <el-tooltip effect="dark" :content="'321天4小时2分'" placement="top-start">
              <td>321天4小时2分</td>
            </el-tooltip>
            <th>序列号</th>
            <el-tooltip effect="dark" :content="'2312425123sadf23123'" placement="top-start">
              <td>2312425123sadf23123</td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>运行状态</th>
            <el-tooltip effect="dark" :content="'在线'" placement="top-start">
              <td>
                <div class="alarm">
                  <div class="alarm-level online">在线</div>
                </div>
              </td>
            </el-tooltip>
            <th>实时告警</th>
            <el-tooltip effect="dark" placement="top-start">
              <td slot="content">
                <div class="alarm-tooltip">
                  <div class="alarm-level urgency">1</div>
                  <div class="alarm-level senior">3</div>
                  <div class="alarm-level lurgency">1</div>
                  <div class="alarm-level general">0</div>
                  <div class="alarm-level hint">1</div>
                </div> 
              </td>
              <td>
                <div class="alarm">
                  <div class="alarm-level urgency">1</div>
                  <div class="alarm-level senior">3</div>
                  <div class="alarm-level lurgency">1</div>
                  <div class="alarm-level general">0</div>
                  <div class="alarm-level hint">1</div>
                </div> 
              </td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>MAC地址</th>
            <el-tooltip effect="dark" :content="'00:22:46:50:e1:0d'" placement="top-start">
              <td colspan="3">00:22:46:50:e1:0d</td>
            </el-tooltip>
          </tr>
          <tr class="tr">
            <th>系统描述</th>
            <el-tooltip effect="dark" content="`inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep 3 04:10:44
                  EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep
                  3 04:10:44 EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1
                  SMP Thu Sep 3 04:10:44 EDT 2009 i686`" placement="top-start">
              <td colspan="3" style="padding-left: 0; padding-right: 0;">
                <textarea readonly class="mul-line-textarea">
                  inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep 3 04:10:44
                  EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1 SMP Thu Sep
                  3 04:10:44 EDT 2009 i686inux app-centos32-1 2.6.18-164.el5PAE #1
                  SMP Thu Sep 3 04:10:44 EDT 2009 i686
                </textarea>
              </td>
            </el-tooltip>
          </tr>
        </tbody>
      </table>
    </main>
  </hite-form>
</template>
<script>
import resourcePicker from "@/app/components/resource/picker/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";

export default {
  name: "serverForm",
  components: {
    resourcePicker,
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
  .table {
    width: 100%;
    border: solid 1px var(--el-collapse-item-border-color);
    border-collapse:collapse;
    table-layout: fixed;
    .table-body {
      width: 100%;
      .tr {
        >th, >td {
          padding-top: 0;
          padding-bottom: 0;
          padding-left: 12px;
          padding-right: 12px;
          font-size: 14px;
          font-weight: 400;
          height: 36px;
          line-height: 36px;
          color: var(--basic-font-color);
          vertical-align: middle;
          border: solid 1px var(--el-collapse-item-border-color);
        }
        th {
          width: 95px;
          font-weight: 600;
          text-align: left;
          white-space: nowrap;
          background: var(--el-collapse-item__header-bg);
          &:first-of-type {
            border-left: 0 none;
          }
        }
        td {
          text-align: left;
          overflow: hidden; 
          white-space: nowrap;
          text-overflow: ellipsis;
          background: var(--basic-bg-color);
          &:last-of-type {
            border-right: 0 none;
          }
        }
        &:first-of-type {
          >th, >td {
            border-top: 0 none;
          }
        }
        .mul-line-textarea {
          display: block;
          margin: 0;
          width: 100%;
          height: 70px;
          line-height: 26px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          background: var(--basic-bg-color);
          border: 0 none;
          resize: none;
          overflow-x: hidden;
          overflow-y: auto;
          &:focus-visible {
            outline: none;
          }
        }
      }
    }
  }

  .alarm, .alarm-tooltip {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .alarm-level {
      position: relative;
      padding-left: 14px;
      padding-right: 10px;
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
    &.alarm {
      .alarm-level {
        color: var(--basic-font-color);
      }
    }
  }
</style>
