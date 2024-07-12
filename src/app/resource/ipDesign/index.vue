<template>
  <div class="container ipDesign-container">
    <left-right-template :leftWidth="290" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
          <div class="btn-wrapper" title="IP">
            <hite-ip-range v-model="ipDesignForm.range" icon="icon-ip" :modes="['subnet','range']" default-mode="subnet" :showText="false" @confirm="confirmIpDesign"></hite-ip-range>
          </div>
          <!-- <div class="btn-wrapper" title="IP">
          </div> -->
        </div>
        <ul class="hite-ul">
          <li :class="['tooltip-li', {active: (item.id === activeId)}]" v-for="item in ipDesignCopy" :key="item.id">
            <!-- <hite-tooltip effect="dark" :content="item.ipRange" placement="top"> -->
              <div class="label" style="padding-left: 15px;" @click="handleItem(item.id, item.ipRange)">
                {{ item.ipRange }}
              </div>
            <!-- </hite-tooltip> -->
            <svg-icon icon-class="delete" style="width: 20px;height: 32px;padding: 0px 2px; margin-left: 2px; cursor: pointer;" class-name="delete" @click="delIpDesign(item)" />
          </li>
          <li :class="['tooltip-li', {active: (-1 === activeId)}]" :key="-1">
            <!-- <hite-tooltip effect="dark" content="未规划" placement="top"> -->
              <div class="label" @click="handleItem(-1, '-1')">
                未规划
              </div>
            <!-- </hite-tooltip> -->
          </li>
        </ul>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :showOperation="activeId === -1" :page="page" @load="queryIpList" :immediate="false">
            <template #headers>
              <hite-button @click="showUnusedIps" v-if="activeId !== -1">未使用IP: {{ unusedIpsCount }}</hite-button>
            </template>
            <template v-slot:row="data">
              <div
                :class="data.row.portStatus === '1'? 'green-column': 'gray-column'"
                v-if="data.column.name =='portStatus'"
              >
                <hite-enum
                  :value="data.row.portStatus"
                  enum="port_status"
                ></hite-enum>
              </div>
              <template v-if="data.column.name =='connectedTo.portStatus'">
                <div
                  :class="data.row.connectedTo.portStatus === '1'? 'green-column': 'gray-column'"
                  v-if="data.row.connectedTo != null"
                >
                  <hite-enum
                    :value="data.row.connectedTo.portStatus"
                    enum="port_status"
                  ></hite-enum>
                </div>
              </template>
              <template v-if="data.column.name =='connectedTo.resourceId'">
                <a
                  @click="$toPage({name: 'resourceView', params:{meta: data.row.connectedTo.resourceClass, template: 'resource', id: data.row.connectedTo.resourceId}})"
                  style="color:#18AFFF"
                  v-if="data.row.connectedTo != null"
                  >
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
      @close="ipDesignVisible = false"
      >
      <hite-form
        :model="ipDesignForm"
        :rules="ipDesignRules"
        label-position="right"
        label-width="80px"
        ref="form2"
        class="dialog-form"
        >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="IP范围" prop="range">
              <!-- <div class="ips-wrapper">
                <input :value="ip1" ref="ip1" @keyup="e => focusValid(e, 1)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip2" ref="ip2" @keyup="e => focusValid(e, 2)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip3" ref="ip3" @keyup="e => focusValid(e, 3)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip4" ref="ip4" @keyup="e => focusValid(e, 4)" class="native-input" />
                <span class="dot split">/</span>
                <input :value="ip5" ref="ip5" @keyup="e => focusValid(e, 5)" class="native-input" />
              </div> -->
              <hite-ip-range v-model="ipDesignForm.range" icon="icon-ip" :modes="['subnet','range']" default-mode="subnet"></hite-ip-range>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="ipDesignVisible = false">取消</hite-button>
        <hite-button @click="confirmIpDesign(true)">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="未使用IP"
      :visible.sync="unusedIpsVisible"
      width="800px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      @close="unusedIpsVisible = false"
      >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="unusedIpsTable" v-if="unusedIpsVisible" v-model="unusedIpsTableConfig" :page="unusedIpsPage" @load="getUnusedIpsPage">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="unusedIpsVisible = false">取消</hite-button>
        <hite-button @click="unusedIpsVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="ip_partition_change" @beep="refreshIpDesignList"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .ipDesign-container {
    .search-wrapper {
      display: flex;
      align-items: center;

      .search-input {
        flex-grow: 1;
        width: 0;
      }

      .btn-wrapper {
        width: 32px;
        height: 32px;
        text-align: center;
        line-height: 32px;
        border: 1px solid var(--basic-border-color);
        background: rgba(199,208,229,0.1);
        border-radius: 4px 4px 4px 4px;
        margin-left: 8px;
        cursor: pointer;
      }
    }
    .hite-ul {
      padding-top: 13px;
      height: calc(100% - 32px);
    }

    .ips-wrapper {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      overflow: auto;
      .native-input {
        flex: 1;
        min-width: 30px;
      }
      .dot {
        display: inline-block;
        width: 2px;
        height: 32px;
        line-height: 30px;
        margin-left: 6px;
        margin-right: 6px;
        color: var(--basic-font-color);
        text-align: center;
        &.split {
          width: 6px;
          margin-left: 4px;
          margin-right: 4px;
        }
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
