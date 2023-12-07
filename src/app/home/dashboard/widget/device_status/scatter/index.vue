<template>
  <div class="scatterChart-container">
    <div class="chart-wrapper">
      <div class="chart-title">
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square online"></div>
          </div>
          <span class="icon-item-text">在线 <i>{{ onlineCount }}</i></span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square offline"></div>
          </div>
          <span class="icon-item-text">离线 <i>{{ offlineCount }}</i></span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square unknown"></div>
          </div>
          <span class="icon-item-text">未知 <i>{{ unknownCount }}</i></span>
        </div>
      </div>
      <div class="chart-body" v-if="settingData.showByType == 0">
        <div class="chart-body-inner">
          <div class="chart-item-wrapper">
            <div class="chart-item" v-for="item in form" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
              <div v-if="item.workingState == 'online'" class="status-square online"></div>
              <div v-else-if="item.workingState == 'offline'" class="status-square offline"></div>
              <div v-else class="status-square unknown"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="table-body" v-else>
        <div class="table-body-wrapper">
          <div class="table">
            <div class="tbody">
              <div class="tr" v-for="[metaClass, metaClassData] in Object.entries(tableData)" :key="metaClass">
                <div class="cell meta-class"><span>{{ __getMetaLabel(metaClass) }}</span></div>
                <div class="cell status-chart">
                  <div class="chart-item-wrapper">
                    <div class="chart-item" v-for="item in metaClassData.data" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
                      <div v-if="item.workingState == 'online'" class="status-square online"></div>
                      <div v-else-if="item.workingState == 'offline'" class="status-square offline"></div>
                      <div v-else class="status-square unknown"></div>
                    </div>
                  </div>
                </div>
                <div class="cell status-sum">
                  <div class="table-title">
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square online"></div>
                      </div>
                      <span class="icon-item-text">在线 <i>{{ metaClassData.onlineCount }}</i></span>
                    </div>
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square offline"></div>
                      </div>
                      <span class="icon-item-text">离线 <i>{{ metaClassData.offlineCount }}</i></span>
                    </div>
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square unknown"></div>
                      </div>
                      <span class="icon-item-text">未知 <i>{{ metaClassData.unknownCount }}</i></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'scatterChart',
    components: {
      errNotice
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        form: null,
        tableData: {},
        isBeeper: false,
        onlineCount: 0,
        offlineCount: 0,
        unknownCount: 0
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitChart().then(res => {
          this.isBeeper = true
        })
      },
      repaitChart() {
        return widgetService.queryWidgetByName('device_status', {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList, config: this.settingData}).then(res => {
            if(res.status == 200) {
              this.form = res.data
              this.form=[
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": "YBA0615000743",
    "ipNumber": 3232286721,
    "metaClass": "3onedata",
    "ip": "192.168.200.1",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "三旺交换机_192.168.200.1",
    "monitorState": "1",
    "mac": "00:22:6F:2C:36:76",
    "manufacturer": "3onedata",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "3onedata_192.168.200.1_00:22:6F:2C:36:76_YBA0615000743",
    "lastOnlineTime": 1701936827787,
    "createdTime": 1701339168000,
    "model": "ManagedSwitch2",
    "id": 688,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": "YBA0408000433",
    "ipNumber": 3232286722,
    "metaClass": "3onedata",
    "ip": "192.168.200.2",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "三旺交换机_192.168.200.2",
    "monitorState": "1",
    "mac": "00:22:6F:28:D7:E0",
    "manufacturer": "3onedata",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "3onedata_192.168.200.2_00:22:6F:28:D7:E0_YBA0408000433",
    "lastOnlineTime": 1701936827805,
    "createdTime": 1701339168000,
    "model": "Industrial Switch\n",
    "id": 689,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846156000,
    "updatedBy": "zb",
    "serialNumber": "94343499951A4X2296",
    "ipNumber": 3232286723,
    "metaClass": "hirschmann",
    "ip": "192.168.200.3",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.3",
    "monitorState": "1",
    "mac": "EC:74:BA:D8:1C:21",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 6,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.3_EC:74:BA:D8:1C:21_94343499951A4X2296",
    "lastOnlineTime": 1701766160628,
    "createdTime": 1701339170000,
    "model": "rs30-0802",
    "id": 696,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846156000,
    "updatedBy": "zb",
    "serialNumber": "9421709991141C0549",
    "ipNumber": 3232286724,
    "metaClass": "hirschmann",
    "ip": "192.168.200.4",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.4",
    "monitorState": "1",
    "mac": "94:AE:E3:45:A3:E0",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.4_94:AE:E3:45:A3:E0_9421709991141C0549",
    "lastOnlineTime": 1701766160596,
    "createdTime": 1701339169000,
    "model": "BRS30-0804OOOO-TTCZ99HHSEA",
    "id": 690,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846158000,
    "updatedBy": "zb",
    "serialNumber": "943940999101607659",
    "ipNumber": 3232286725,
    "metaClass": "hirschmann",
    "ip": "192.168.200.5",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.5",
    "monitorState": "1",
    "mac": "00:80:63:CD:BA:D5",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.5_00:80:63:CD:BA:D5_943940999101607659",
    "lastOnlineTime": 1701766160723,
    "createdTime": 1701339172000,
    "model": "mar1130-4g",
    "id": 701,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846158000,
    "updatedBy": "zb",
    "serialNumber": "9421239990110C3430",
    "ipNumber": 3232286726,
    "metaClass": "hirschmann",
    "ip": "192.168.200.6",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.6",
    "monitorState": "1",
    "mac": "94:AE:E3:4C:D4:4C",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.6_94:AE:E3:4C:D4:4C_9421239990110C3430",
    "lastOnlineTime": 1701766160703,
    "createdTime": 1701339171000,
    "model": "GRS1030-8T8ZSMMZ9HHSE2S",
    "id": 700,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846156000,
    "updatedBy": "zb",
    "serialNumber": "9421239990110C3429",
    "ipNumber": 3232286727,
    "metaClass": "hirschmann",
    "ip": "192.168.200.7",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.7",
    "monitorState": "1",
    "mac": "94:AE:E3:4C:D4:0C",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.7_94:AE:E3:4C:D4:0C_9421239990110C3429",
    "lastOnlineTime": 1701766160645,
    "createdTime": 1701339170000,
    "model": "GRS1030-8T8ZSMMZ9HHSE2S",
    "id": 697,
    "workingState": "online"
  },
  {
    "updatedTime": 1701401216000,
    "updatedBy": "admin",
    "serialNumber": null,
    "ipNumber": 3232286728,
    "metaClass": "kyland",
    "ip": "192.168.200.8",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "东土交换机_192.168.200.8",
    "monitorState": "1",
    "mac": "00:1E:CD:2F:81:F0",
    "manufacturer": "kyland",
    "monitorTemplate": null,
    "credential": 6,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "kyland_192.168.200.8_00:1E:CD:2F:81:F0",
    "lastOnlineTime": 1701344593814,
    "createdTime": 1701339166000,
    "model": null,
    "id": 670,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936828000,
    "updatedBy": "tianmeng",
    "serialNumber": "S60B0042A210300008",
    "ipNumber": 3232286728,
    "metaClass": "kyland",
    "ip": "192.168.200.8",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "东土交换机_192.168.200.8",
    "monitorState": "1",
    "mac": "00:1E:CD:2F:81:F0",
    "manufacturer": "kyland",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "kyland_192.168.200.8_00:1E:CD:2F:81:F0_S60B0042A210300008",
    "lastOnlineTime": 1701936828006,
    "createdTime": 1701344598000,
    "model": "SICOM6432G-4GX24GE-HV-HV",
    "id": 1094,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": null,
    "ipNumber": 3232286729,
    "metaClass": "kyland",
    "ip": "192.168.200.9",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "东土交换机_192.168.200.9",
    "monitorState": "1",
    "mac": "00:1E:CD:34:2D:D4",
    "manufacturer": "kyland",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "zb",
    "metaTemplate": "resource",
    "name": "kyland_192.168.200.9_00:1E:CD:34:2D:D4",
    "lastOnlineTime": 1701936827513,
    "createdTime": 1701846134000,
    "model": null,
    "id": 1152,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846157000,
    "updatedBy": "zb",
    "serialNumber": "943916201063001359",
    "ipNumber": 3232286730,
    "metaClass": "hirschmann",
    "ip": "192.168.200.10",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.10",
    "monitorState": "1",
    "mac": "64:60:38:8D:C8:00",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.10_64:60:38:8D:C8:00_943916201063001359",
    "lastOnlineTime": 1701766160667,
    "createdTime": 1701339170000,
    "model": "mach4002-24G",
    "id": 698,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846157000,
    "updatedBy": "zb",
    "serialNumber": "943859201052001262",
    "ipNumber": 3232286731,
    "metaClass": "hirschmann",
    "ip": "192.168.200.11",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.11",
    "monitorState": "1",
    "mac": "00:80:63:9A:3A:80",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.11_00:80:63:9A:3A:80_943859201052001262",
    "lastOnlineTime": 1701766160683,
    "createdTime": 1701339171000,
    "model": "mach4002-48-4G",
    "id": 699,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846158000,
    "updatedBy": "zb",
    "serialNumber": "942287999000101602",
    "ipNumber": 3232286732,
    "metaClass": "hirschmann",
    "ip": "192.168.200.12",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.12",
    "monitorState": "1",
    "mac": "A0:B0:86:37:24:92",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.12_A0:B0:86:37:24:92_942287999000101602",
    "lastOnlineTime": 1701766160741,
    "createdTime": 1701339172000,
    "model": "GRS106-6F8F16TSL9Z9HHSE2A99",
    "id": 702,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846156000,
    "updatedBy": "zb",
    "serialNumber": "9421359990406C1416",
    "ipNumber": 3232286733,
    "metaClass": "hirschmann",
    "ip": "192.168.200.13",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.13",
    "monitorState": "1",
    "mac": "94:AE:E3:4B:81:C4",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.13_94:AE:E3:4B:81:C4_9421359990406C1416",
    "lastOnlineTime": 1701766160613,
    "createdTime": 1701339169000,
    "model": "GRS1042-6T6ZSHH01Z9HHSE3AMR",
    "id": 691,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": "FOC2418L2ED",
    "ipNumber": 3232286734,
    "metaClass": "cisco",
    "ip": "192.168.200.14",
    "icon": null,
    "description": null,
    "systemDesc": "1",
    "label": "思科交换机_192.168.200.14",
    "monitorState": "1",
    "mac": "AC:4A:56:68:58:40",
    "manufacturer": "cisco",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "cisco_192.168.200.14_AC:4A:56:68:58:40_FOC2418L2ED",
    "lastOnlineTime": 1701936827690,
    "createdTime": 1701339166000,
    "model": "WS-C2960L-8TS-LL",
    "id": 675,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": "FCW2339A1X2",
    "ipNumber": 3232286735,
    "metaClass": "cisco",
    "ip": "192.168.200.15",
    "icon": null,
    "description": null,
    "systemDesc": "1",
    "label": "思科交换机_192.168.200.15",
    "monitorState": "1",
    "mac": "7C:21:0D:54:CE:40",
    "manufacturer": "cisco",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "cisco_192.168.200.15_7C:21:0D:54:CE:40_FCW2339A1X2",
    "lastOnlineTime": 1701936827722,
    "createdTime": 1701339167000,
    "model": "WS-C2960L-8TS-LL",
    "id": 683,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "serialNumber": "TAIKQ1004295",
    "ipNumber": 3232286736,
    "metaClass": "moxa_switch",
    "ip": "192.168.200.16",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "Moxa交换机_192.168.200.16",
    "monitorState": "1",
    "mac": "00:90:E8:83:63:37",
    "manufacturer": "moxa_switch",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "moxa_switch_192.168.200.16_00:90:E8:83:63:37_TAIKQ1004295",
    "lastOnlineTime": 1701936828077,
    "createdTime": 1701339175000,
    "model": "EDS-510E-3GTXSFP",
    "id": 713,
    "workingState": "online"
  },
  {
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "serialNumber": null,
    "ipNumber": 3232286737,
    "metaClass": "moxa_switch",
    "ip": "192.168.200.17",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "Moxa交换机_192.168.200.17",
    "monitorState": "1",
    "mac": "00:90:E8:96:F4:B4",
    "manufacturer": "moxa_switch",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "moxa_switch_192.168.200.17_00:90:E8:96:F4:B4",
    "lastOnlineTime": 1701936828060,
    "createdTime": 1701339174000,
    "model": "PT-7828",
    "id": 712,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846045000,
    "updatedBy": "zb",
    "serialNumber": null,
    "ipNumber": 3232286738,
    "metaClass": "hiscom",
    "ip": "192.168.200.18",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "海斯科交换机_192.168.200.18",
    "monitorState": "1",
    "mac": "00:0E:0C:21:01:07",
    "manufacturer": "hiscom",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hiscom_192.168.200.18_00:0E:0C:21:01:07",
    "lastOnlineTime": null,
    "createdTime": 1701339167000,
    "model": null,
    "id": 686,
    "workingState": "unknown"
  },
  {
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "serialNumber": null,
    "ipNumber": 3232286739,
    "metaClass": "hiscom",
    "ip": "192.168.200.19",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "海斯科交换机_192.168.200.19",
    "monitorState": "1",
    "mac": "94:59:07:13:33:FF",
    "manufacturer": "hiscom",
    "monitorTemplate": null,
    "credential": 2,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "hiscom_192.168.200.19_94:59:07:13:33:FF",
    "lastOnlineTime": 1701936827741,
    "createdTime": 1701339167000,
    "model": null,
    "id": 687,
    "workingState": "online"
  },
  {
    "updatedTime": 1701846156000,
    "updatedBy": "zb",
    "serialNumber": "942999844011001147",
    "ipNumber": 3232286741,
    "metaClass": "hirschmann",
    "ip": "192.168.200.21",
    "icon": null,
    "description": null,
    "systemDesc": null,
    "label": "赫思曼交换机_192.168.200.21",
    "monitorState": "1",
    "mac": "94:AE:E3:1A:85:AE",
    "manufacturer": "hirschmann",
    "monitorTemplate": null,
    "credential": 1,
    "createdBy": "admin",
    "metaTemplate": "resource",
    "name": "hirschmann_192.168.200.21_94:AE:E3:1A:85:AE_942999844011001147",
    "lastOnlineTime": null,
    "createdTime": 1701401286000,
    "model": "MTS2824-4X-S(V1)",
    "id": 1103,
    "workingState": "unknown"
  },
  {
    "ipNumber": 3232286800,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "localhost.localdomain",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339173000,
    "id": 705,
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.80",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.80",
    "version": "3.10.0-1160.92.1.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.80",
    "lastOnlineTime": 1701936827920,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286801,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "localhost.localdomain",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339173000,
    "id": 706,
    "updatedTime": 1701936827000,
    "updatedBy": "admin",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.81",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.81",
    "version": "3.10.0-1160.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.81",
    "lastOnlineTime": 1701936827937,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286805,
    "metaClass": "windows",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "WIN-9Q2DVE25E5Q",
    "credential": 2,
    "hypervisor": null,
    "createdTime": 1701339178000,
    "id": 717,
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "os": "Windows",
    "cpus": null,
    "ip": "192.168.200.85",
    "cpuMhz": null,
    "label": "windows设备_192.168.200.85",
    "version": "Windows 8.1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "windows_192.168.200.85",
    "lastOnlineTime": 1701936828151,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286806,
    "metaClass": "windows",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "WIN-BJ3IH7R1GVC",
    "credential": 2,
    "hypervisor": null,
    "createdTime": 1701339178000,
    "id": 718,
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "os": "Windows",
    "cpus": null,
    "ip": "192.168.200.86",
    "cpuMhz": null,
    "label": "windows设备_192.168.200.86",
    "version": "Windows 8.1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "windows_192.168.200.86",
    "lastOnlineTime": 1701936828186,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286807,
    "metaClass": "windows",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "WIN-87P6RB88QGB",
    "credential": 2,
    "hypervisor": null,
    "createdTime": 1701401294000,
    "id": 1104,
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "os": "Windows",
    "cpus": null,
    "ip": "192.168.200.87",
    "cpuMhz": null,
    "label": "windows设备_192.168.200.87",
    "version": "Windows 8.1",
    "monitorTemplate": null,
    "createdBy": "admin",
    "metaTemplate": "resource",
    "name": "windows_192.168.200.87",
    "lastOnlineTime": 1701936828239,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286808,
    "metaClass": "windows",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "WIN-PMFRT483QBR",
    "credential": 2,
    "hypervisor": null,
    "createdTime": 1701339180000,
    "id": 720,
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "os": "Windows",
    "cpus": null,
    "ip": "192.168.200.88",
    "cpuMhz": null,
    "label": "windows设备_192.168.200.88",
    "version": "Windows 8.1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "windows_192.168.200.88",
    "lastOnlineTime": 1701936828282,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286810,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "sampler26",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339173000,
    "id": 704,
    "updatedTime": 1701936827000,
    "updatedBy": "admin",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.90",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.90",
    "version": "3.10.0-1160.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.90",
    "lastOnlineTime": 1701936827903,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286812,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "centos7",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339173000,
    "id": 703,
    "updatedTime": 1701919012000,
    "updatedBy": "zb",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.92",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.92",
    "version": "3.10.0-957.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.92",
    "lastOnlineTime": 1701918922930,
    "memSize": null,
    "workingState": "offline"
  },
  {
    "ipNumber": 3232286813,
    "metaClass": "windows",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "WIN-SMF5BKPK02N",
    "credential": 2,
    "hypervisor": null,
    "createdTime": 1701339180000,
    "id": 721,
    "updatedTime": 1701936828000,
    "updatedBy": "zb",
    "os": "Windows",
    "cpus": null,
    "ip": "192.168.200.93",
    "cpuMhz": null,
    "label": "windows设备_192.168.200.93",
    "version": "Windows 8.1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "windows_192.168.200.93",
    "lastOnlineTime": 1701936828320,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286814,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "redhat7",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339174000,
    "id": 708,
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.94",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.94",
    "version": "3.10.0-1160.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.94",
    "lastOnlineTime": 1701936827976,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286815,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "ubuntu16",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701339174000,
    "id": 707,
    "updatedTime": 1701936827000,
    "updatedBy": "admin",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.95",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.95",
    "version": "4.4.0-186-generic #216-Ubuntu",
    "monitorTemplate": null,
    "createdBy": "tianmeng",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.95",
    "lastOnlineTime": 1701936827956,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286816,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "ubuntu18",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701846159000,
    "id": 1153,
    "updatedTime": 1701936827000,
    "updatedBy": "zb",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.96",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.96",
    "version": "4.15.0-213-generic #224-Ubuntu",
    "monitorTemplate": null,
    "createdBy": "zb",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.96",
    "lastOnlineTime": 1701936827530,
    "memSize": null,
    "workingState": "online"
  },
  {
    "ipNumber": 3232286900,
    "metaClass": "linux",
    "cpuModel": null,
    "icon": null,
    "description": null,
    "monitorState": "1",
    "hostname": "localhost.localdomain",
    "credential": null,
    "hypervisor": null,
    "createdTime": 1701401282000,
    "id": 1102,
    "updatedTime": 1701875813000,
    "updatedBy": "admin",
    "os": "Linux",
    "cpus": null,
    "ip": "192.168.200.180",
    "cpuMhz": null,
    "label": "linux设备_192.168.200.180",
    "version": "3.10.0-1160.92.1.el7.x86_64 #1",
    "monitorTemplate": null,
    "createdBy": "admin",
    "metaTemplate": "resource",
    "name": "linux_192.168.200.180",
    "lastOnlineTime": 1701875752798,
    "memSize": null,
    "workingState": "offline"
  }
]
              this.tableData = {}

              this.onlineCount = 0
              this.offlineCount = 0
              this.unknownCount = 0
              this.form.forEach(item => {
                if(!this.tableData[item.metaClass]) {
                  this.tableData[item.metaClass] = {data: [item], onlineCount: 0, offlineCount: 0, unknownCount: 0}
                } else {
                  this.tableData[item.metaClass].data.push(item)
                }
                if(item.workingState == 'online') {
                  this.onlineCount++
                  this.tableData[item.metaClass].onlineCount++
                } else if(item.workingState == 'offline') {
                  this.offlineCount++
                  this.tableData[item.metaClass].offlineCount++
                } else {
                  this.unknownCount++
                  this.tableData[item.metaClass].unknownCount++
                }
              })
            } else {
              this.$refs.errNotice.open(res.message)
            }
          })
      },
      goPerformanceDetail(item) {
        this.$router.push({name: 'performanceDetail', params:{meta: item.metaClass, id: item.id}})
      }
    },
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    .chart-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      .chart-title {
        display: flex;
        justify-content: flex-end;
        padding-right: 20px;
        margin-top: 11px;
        margin-bottom: 4px;
        .icon-item {
          height: 22px;
          margin-left: 16px;
          .icon-item-icon {
            display: inline-block;
            width: 12px;
            height: 12px;
            line-height: 22px;
          }
          .icon-item-text {
            display: inline-block;
            font-size: 14px;
            height: 22px;
            line-height: 22px;
            color: var(--basic-font-color);
            > i {
              font-style: normal;
              margin-left: 4px;
            }
          }
        }
      }
      .chart-body {
        width: 100%;
        flex: 1;
        padding: 0px 11px 12px 11px;
        overflow: hidden;
        .chart-body-inner {
          width: 100%;
          height: 100%;
          padding: 6px 6px 6px 6px;
          background: var(--el-collapse-item__header-bg);
          overflow: auto;
        }
        .chart-item-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          align-content: flex-start;
          .chart-item {
            width: 16px;
            height: 16px;
            line-height: 16px;
            margin: 2px;
            cursor: pointer;
          }
        }
      }
      .table-body {
        width: 100%;
        flex: 1;
        padding: 4px 8px 8px 8px;
        overflow: hidden;
        .table-body-wrapper {
          height: 100%;
          overflow: auto;
        }
        .table {
          display: table;
          width: 100%;
          border: 1px solid var(--basic-border-color);
          border-collapse:collapse;
          .tbody {
            display: table-row-group;
            .tr {
              display: table-row;
              border: 1px solid var(--basic-border-color);
              .cell {
                display: table-cell;
                border: 1px solid var(--basic-border-color);
                vertical-align: middle;
                text-align: left;
                &.meta-class {
                  padding-left: 12px;
                  padding-right: 12px;
                  font-size: 14px;
                  font-weight: 400;
                  color: var(--basic-font-color);
                }
                &.status-chart {
                  padding-left: 10px;
                  padding-right: 13px;
                  padding-top: 13px;
                  padding-bottom: 13px;
                }
                &.status-sum {
                  padding-left: 25px;
                  padding-right: 25px;
                  padding-top: 10px;
                  padding-bottom: 10px;
                }
              }
              .chart-item-wrapper {
                width: 100%;
                height: 100%;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                align-content: flex-start;
                .chart-item {
                  width: 16px;
                  height: 16px;
                  line-height: 16px;
                  margin: 2px;
                  cursor: pointer;
                }
              }
              .table-title {
                .icon-item {
                  height: 22px;
                  white-space: nowrap;
                  .icon-item-icon {
                    display: inline-block;
                    width: 12px;
                    height: 12px;
                    line-height: 22px;
                  }
                  .icon-item-text {
                    display: inline-block;
                    font-size: 14px;
                    height: 22px;
                    line-height: 22px;
                    color: var(--basic-font-color);
                    > i {
                      font-style: normal;
                      margin-left: 4px;
                    }
                  }
                }
              }
            }
          }
        }
      }
      .status-square {
        display: inline-block;
        width: 100%;
        height: 100%;
        border-radius: 2px 2px 2px 2px;
        &.online {
          background: #52BC47;
        }
        &.offline {
          background: #F84040;
        }
        &.unknown {
          background: #D9D9D9;
        }
      }
    }
  }
</style>