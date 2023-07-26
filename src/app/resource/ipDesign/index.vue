<template>
  <div class="container ipDesign-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px;"
          >
            <svg-icon icon-class="search" slot="suffix" class-name="icon-search" />
          </hite-input>
          <div class="btn-wrapper" title="IP" @click="createIP(null)">
            <i class="el-icon-position"></i>
          </div>
        </div>
        <ul class="ipDesign-ul">
          <li :class="['ipDesign-li', {active: (item.id === activeId)}]" v-for="item in ipDesignCopy" :key="item.id">
            <el-tooltip effect="dark" :content="item.ipRange" placement="top">
              <div class="label" @click="handleItem(item.id, item.ipRange)">
                {{ item.ipRange }}
              </div>
            </el-tooltip>
            <svg-icon icon-class="account-del" style="width: 20px;height: 32px;padding: 0px 2px; margin-left: 2px; cursor: pointer;" class-name="account-del" @click="delIpDesign(item)" />
          </li>
          <li :class="['ipDesign-li', {active: (-1 === activeId)}]" :key="-1">
            <el-tooltip effect="dark" content="未规划" placement="top">
              <div class="label" @click="handleItem(-1, '-1')">
                未规划
              </div>
            </el-tooltip>
          </li>
        </ul>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryIpList">
            <template #headers>
              <hite-button type="primary" @click="showUnusedIps" v-if="activeId !== -1">未使用IP: {{ unusedIpsCount }}</hite-button>
            </template>
            <template v-slot:row="data">
              <div
                :class="data.row.portStatus === '1'? 'green-column': 'gray-column'"
                v-if="data.column.name =='portStatus'"
              >
                <hite-enum
                  :value="data.row.portStatus"
                  enum="port_connect_status"
                ></hite-enum>
              </div>
              <div
                :class="data.row.connectedTo.portStatus === '1'? 'green-column': 'gray-column'"
                v-if="data.column.name =='connectedTo.portStatus'"
              >
                <hite-enum
                  :value="data.row.connectedTo.portStatus"
                  enum="port_connect_status"
                ></hite-enum>
              </div>
              <template v-if="data.column.name =='connectedTo.resourceId'">
                <a 
                  @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.resourceClass } , params:{id: data.row.indicator.id}})" 
                  style="color:#18AFFF">
                  {{ data.row.connectedTo.resourceName + '(' + data.row.connectedTo.ip + ')'}}
                </a>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-dialog
      title="IP规划"
      :visible.sync="ipDesignVisible"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      >
      <hite-form
        :model="ipDesignForm"
        :rules="ipDesignRules"
        label-position="right"
        label-width="100px"
        ref="form2"
        class="dialog-form"
        >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="IP范围" prop="ipRangeStart">
              <div class="ips-wrapper">
                <el-input-number v-model="ip1" ref="ip1" @keyup.native="e => focusValid(e, 1)" :min="1" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip2" ref="ip2" @keyup.native="e => focusValid(e, 2)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip3" ref="ip3" @keyup.native="e => focusValid(e, 3)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip4" ref="ip4" @keyup.native="e => focusValid(e, 4)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">/</span>
                <el-input-number v-model="ip5" ref="ip5" @keyup.native="e => focusValid(e, 5)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
              </div>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="ipDesignVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIpDesign">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="未使用IP"
      :visible.sync="unusedIpsVisible"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      >
      <div class="dialog-wrapper">
        <div class="content-table">
          <hite-static-table ref="unusedIpsTable" :config="unusedIpsTableConfig" :value="unusedIpsPage" >
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="unusedIpsVisible = false">取消</hite-button>
        <hite-button type="primary" @click="unusedIpsVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-show="false" type="websocket" topics="ip_partition_change"
      @beep="refreshIpDesignList"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .ipDesign-container {
    .search-wrapper {
      display: flex;
      align-items: center;
      margin-bottom: 11px;
      .btn-wrapper {
        width: 32px;
        height: 32px;
        text-align: center;
        line-height: 32px;
        background: rgba(199,208,229,0.1);
        border-radius: 4px 4px 4px 4px;
        margin-left: 8px;
        cursor: pointer;
      }
    }
    .ipDesign-ul {
      padding: 0;
      margin: 0;
      padding-top: 13px;
      height: calc(100% - 32px);
      overflow-y: auto;
    }
    .ipDesign-li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 32px;
      line-height: 32px;
      padding-left: 0px;
      padding-right: 8px;
      position: relative;
      &.active, &:hover {
        background: rgba(20,123,244,0.2);
      }
      .label {
        flex: 1;
        padding-left: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #fff;
        cursor: pointer;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
      .label-input {
        flex: 1;
        height: 32px;
        margin-left: 18px;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
      }
    }

    .ips-wrapper {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .ip-input {
        width: 30px;
        height: 32px;
        background: #21242C;
        border: 1px solid #495778;
        color: #fff;
        outline-style: none;
        border-radius: 4px;
        ::v-deep {
          .el-input {
            height: 100%;
            .el-input__inner {
              padding-left: 4px;
              padding-right: 4px;
              font-size: 12px;
              border: 0 none;
              height: 100%;
            }
          }
        }
      }
      .dot {
        width: 8px;
        height: 32px;
        line-height: 32px;
        color: #495778;
        text-align: center;
      }
    }
    .dialog-wrapper {

      .content-table {
        min-height: 78px;
        max-height: 360px;
        overflow: auto;
        padding: 24px 26px;
      }
    }
  }
</style>