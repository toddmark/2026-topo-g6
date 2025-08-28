<template>
  <div class="basic_info-container">
    <template v-if="settingData.resouceGenera === 'host'">
      <bmc :settingData="settingData" @isBusy="isBusy" v-if="settingData.resourceClass === 'bmc'"/>
      <server :settingData="settingData" @isBusy="isBusy" v-else/>
    </template>
    <network :settingData="settingData" v-else-if="settingData.resouceGenera === 'network'" @isBusy="isBusy"/>
    <physical-link :settingData="settingData" v-else-if="settingData.resouceGenera === 'Link'" @isBusy="isBusy"/>
    <terminal :settingData="settingData" v-else-if="settingData.resouceGenera === 'terminal'" @isBusy="isBusy"/>
    <database :settingData="settingData" v-else-if="settingData.resouceGenera === 'database'" @isBusy="isBusy"/>
    <middleware :settingData="settingData" v-else-if="settingData.resouceGenera === 'middleware'" @isBusy="isBusy"/>
  </div>
</template>
<script>
import server from "./server.vue"
import bmc from "./bmc.vue"
import network from "./network.vue"
import physicalLink from "./physicalLink.vue"
import terminal from "./terminal.vue"
import database from "./database.vue"
import middleware from "./middleware.vue"

export default {
  name: "formChart",
  components: {
    bmc,
    server,
    network,
    physicalLink,
    terminal,
    database,
    middleware
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {

    }
  },
  mounted() {
  },
  methods: {
    isBusy(val) {
      this.$emit('isBusy', val)
    }
  },
};
</script>
<style lang="scss">
.basic_info-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;
  .content-form {
    min-width: 530px;
    height: 100%;
    >.content {
      height: 100%;
      .base_info-table {
        width: 100%;
        height: 100%;
        // border-bottom: solid 1px var(--el-collapse-item-border-color);
        border-collapse:collapse;
        table-layout: fixed;
        margin-top: -1px;
        .table-body {
          width: 100%;
          height: 100%;
          overflow: hidden;
          .tr {
            height: 37px;
            >th, >td {
              padding-top: 0;
              padding-bottom: 0;
              padding-left: 12px;
              padding-right: 12px;
              font-size: 14px;
              font-weight: 400;
              height: 37px;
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
          }
          .tr-auto {
            >th, >td {
              padding-top: 0;
              padding-bottom: 0;
              padding-left: 12px;
              padding-right: 12px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              vertical-align: middle;
              border: solid 1px var(--el-collapse-item-border-color);
            }
            th {
              width: 95px;
              font-weight: 600;
              line-height: 36px;
              text-align: left;
              white-space: nowrap;
              background: var(--el-collapse-item__header-bg);
              &:first-of-type {
                border-left: 0 none;
              }
            }
            td {
              line-height: 26px;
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
              height: 100%;
              padding-left: 12px;
              padding-right: 12px;
              padding-top:4px;
              padding-bottom: 0px;
              line-height: 26px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              background: var(--basic-bg-color);
              border: 0 none;
              resize: none;
              overflow: hidden;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-box-orient: vertical;
              background-clip:content-box;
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
    }
  }
}
</style>
