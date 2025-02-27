import industrialScreenService from '@/api/home/industrialScreenService.js';
import { jsonData } from './json/json.js';
import IndustrialScreenTopoLink from "@/app/home/industrialScreen/topoFengJiaTa/link/index.vue";
import IndustrialScreenTopoNode from "@/app/home/industrialScreen/topoFengJiaTa/node/index.vue";
import alarmService from '@/api/monitor/alarmService.js'

export default {
  name: "industrialScreenTopo",
  components: { IndustrialScreenTopoLink, IndustrialScreenTopoNode },
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          topoChangeSeconds: 15,
          dataRefreshSeconds: 15,
          topos: {
            nodes: [],
            links: []
          }
        }
      }
    }
  },
  data() {
    return {
      topoTree: [],
      topoData: {
        nodes: [],
        links: []
      },
      lock: false
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    tryLoadData() {
      if (!this.lock) {
        this.init()
      }
    },
    init() {
      this.lock = true
      this.loadTopoTree().then(() => {
        this.loadLinksByIP().then(() => {
          this.loadData().then(() => {
            this.lock = false
          })
        })
      })
    },
    linkAlarmLv(link, alarmList) {
      let lv = 1
      if (alarmList.some(alarm => alarm.alarmLevel === 5 && alarm.resourceId === link?.data?.id)) {
        lv = 2
      }
      return lv
    },
    nodeAlarmLv(node, alarmList) {
      let lv = 1
      if (alarmList.some(alarm => alarm.alarmLevel === 5 && alarm.resourceIp === node.ip)) {
        lv = 2
      }
      return lv;
    },
    loadData() {

      const linkIds = this.topoData.links.filter(link => link.data && link.data.stpStatus && link.data.stpStatus === "0").map(item => item.data.id)
      const model = { alarmStatus: "ALARM", filters: [], pageNum: 1, pageSize: 10000 }
      model.filters.push(this.__newFilter({ column: 'resourceId', comparison: 'IN', params: linkIds, condition: 'AND' }))
      return alarmService.queryAlarmList(model).then((res) => {
        let alarmList = []
        if (res.status === 200) {
          if (res.data.rows && res.data.rows.length > 0) {
            alarmList = res.data.rows
          }
        }

        this.topoData = this.config.topos
        this.topoData.links.forEach((link, index) => {
          if (link.data && link.data.stpStatus && link.data.stpStatus !== "0") {
            link.jsonData = jsonData[1][index];
          } else {
            const lv = this.linkAlarmLv(link, alarmList)
            link.jsonData = jsonData[lv - 1][index];
          }
        });

        this.topoData.nodes.forEach(node => {
          node.label = node.ip;
          // 开发定位用
          // node.label = node.top + ', ' + node.left;
          if (node.type && node.type === 'topo') {
            let found = this.findTopoByLabelOrId(this.topoTree, node.label, node.id)
            let level = 1
            if (found) {
              if (found.alarmCount.length > 0) {
                level = Math.max(
                  ...found.alarmCount.map((item) => item.level)
                );
              }
            }
            node.image = '/static/images/industrialScreen/' + 'topo-gt-' + level + '.webp';
          } else {
            node.image = '/static/images/industrialScreen/' + 'node-gt-' + this.nodeAlarmLv(node, alarmList) + '.png';
          }
        });
      })

    },
    loadTopoTree() {
      return industrialScreenService.getTopoTree().then(res => {
        if (res.status === 200) {
          this.topoTree = res.data
        } else {
          this.topoTree = []
        }
      })
    },
    loadLinksByIP() {
      const fromIps = Array.from(new Set(this.config.topos.links.filter(topo => topo.fromIp !== null && topo.fromIp !== '').map(topo => topo.fromIp)))
      const toIps = Array.from(new Set(this.config.topos.links.filter(topo => topo.toIp !== null && topo.toIp !== '').map(topo => topo.toIp)))
      return industrialScreenService.queryLinksByFromIpsAndToIps(fromIps, toIps).then(res => {
        if (res.status === 200) {
          const rows = res.data.rows
          this.config.topos.links.forEach((link, index) => {
            const ret = rows.find(row => (row.fromIp === link.fromIp && row.toIp === link.toIp) || (row.fromIp === link.toIp && row.toIp === link.fromIp))
            if (ret) {
              link.data = ret
            }
          })
          this.topoData.links = this.config.topos.links;
        }
      })
    },
    findTopoByLabelOrId(list, label, id) {
      if (list && list.length) {
        for (let child of list) {
          if (child.isLeaf && this.topoMatch(child, label, id)) {
            return child;
          } else if (!child.isLeaf && child.children && child.children.length) {
            let found = this.findTopoByLabelOrId(child.children, label, id);
            if (found) {
              return found;
            }
          }
        }
      } else {
        return null
      }
    },
    topoMatch(topo, label, id) {
      return id ? topo.id === id : topo.label === label;
    }
  },
  beforeDestroy() {

  },
}
