import industrialScreenService from '@/api/home/industrialScreenService.js';
import {jsonData} from './json/json.js';
import IndustrialScreenTopoLink from "@/app/home/industrialScreen/topoGt/link/index.vue";
import IndustrialScreenTopoNode from "@/app/home/industrialScreen/topoGt/node/index.vue";

export default {
  name: "industrialScreenTopo",
  components: {IndustrialScreenTopoLink, IndustrialScreenTopoNode},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          topoChangeSeconds:15,
          dataRefreshSeconds:15,
          topos: [
            {
              nodes: [],
              links: []
            },
            {
              nodes: [],
              links: []
            }
          ]
        }
      }
    }
  },
  data() {
    return {
      topos: [
        {
          nodes: [],
          links: []
        },
        {
          nodes: [],
          links: []
        }
      ],
      topoTree: []
    }
  },
  mounted() {
    this.loadTopoTree().then(() => {
      this.loadData();
    })
  },
  methods: {
    linkAlarmLv(link, alarmList) {
      let lv = 1
      if(alarmList.some(alarm=> alarm.alarmLevel===5 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ))) {
        lv = 5
      } else if(alarmList.some(alarm=> alarm.alarmLevel===4 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ))) {
        lv = 4
      } else if(alarmList.some(alarm=> alarm.alarmLevel===3 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ))) {
        lv = 3
      } else if(alarmList.some(alarm=> alarm.alarmLevel===2 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ))) {
        lv = 2
      } else if(alarmList.some(alarm=> alarm.alarmLevel===1 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ))) {
        lv = 1
      }
      return lv
    },
    nodeAlarmLv(node, alarmList) {
      let lv = 1
      if(alarmList.some(alarm=> alarm.alarmLevel===5 && alarm.resourceIp===node.ip)) {
        lv = 5
      } else if(alarmList.some(alarm=> alarm.alarmLevel===4 && alarm.resourceIp===node.ip)) {
        lv = 4
      } else if(alarmList.some(alarm=> alarm.alarmLevel===3 && alarm.resourceIp===node.ip)) {
        lv = 3
      } else if(alarmList.some(alarm=> alarm.alarmLevel===2 && alarm.resourceIp===node.ip)) {
        lv = 2
      } else if(alarmList.some(alarm=> alarm.alarmLevel===1 && alarm.resourceIp===node.ip)) {
        lv = 1
      }
      return lv;
    },
    loadData() {
      return industrialScreenService.queryAlarms({
        alarmType: "perf,trap,syslog,ip,storm",
      }).then(res => {
        if (res.status === 200) {
          let alarmList = res.data[0].alarmList;
          this.topos = this.config.topos;
          this.topos.links.forEach((link, index) => {
            const lv = this.linkAlarmLv(link, alarmList)
            link.jsonData = jsonData[lv-1][index];
          });
          this.topos.nodes.forEach(node => {
            if(node.type && node.type === 'topo') {
              let found = this.findTopoByLabelOrId(this.topoTree, node.label, node.id)
              let level = 1
              if (found) {
                if (found.alarmCount.length > 0) {
                  // !告警等级越小，告警等级越高
                  level = Math.max(
                    ...found.alarmCount.map((item) => item.level)
                  );
                }
              }
              node.image = '/static/images/industrialScreen/' + 'topo-gt-'+ level +'.webp';
            } else {
              node.image = '/static/images/industrialScreen/' + 'node-gt-'+ this.nodeAlarmLv(node, alarmList) +'.png';
            }
          });
        }
      });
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
