import industrialScreenService from '@/api/home/industrialScreenService.js';
import {jsonData} from './json/json.js';
import IndustrialScreenTopoLink from "@/app/home/industrialScreen/topo/link/index.vue";
import IndustrialScreenTopoNode from "@/app/home/industrialScreen/topo/node/index.vue";

export default {
  name: "industrialScreenTopo",
  components: {IndustrialScreenTopoLink, IndustrialScreenTopoNode},
  props: {
    topoChangeSeconds: {
      type: Number,
      default: 15
    },
    config: {
      type: Object,
      default: () => {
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
      ]
    }
  },
  mounted() {
    this.loadData();
  },
  methods: {
    isLinkRed(link, alarmList) {
      return alarmList.some(alarm=> alarm.alarmLevel===5 && (
        alarm.resourceName.endsWith('_'+link.fromIp+'_'+link.fromIndex+'_'+link.toIp+'_'+link.toIndex)
        || alarm.resourceName.endsWith('_'+link.toIp+'_'+link.toIndex+'_'+link.fromIp+'_'+link.fromIndex)
      ));
    },
    isNodeRed(node, alarmList) {
      return alarmList.some(alarm=> alarm.alarmLevel===5 && alarm.resourceIp===node.ip);
    },
    loadData() {
      return industrialScreenService.queryAlarms({
        alarmType: "perf,trap,syslog,ip,storm",
        alarmLevel: "5"
      }).then(res => {
        if (res.status === 200) {
          let alarmList = res.data[0].alarmList;
          this.topos = this.config.topos;
          this.topos[0].links.forEach((link, index) => {
            link.jsonData = this.isLinkRed(link, alarmList) ? jsonData[0][1][index] : jsonData[0][0][index];
          });
          this.topos[0].nodes.forEach(node => {
            node.image = '/static/images/industrialScreen/' + (this.isNodeRed(node, alarmList) ? 'red' : 'green') + '_node.png';
          });
          this.topos[1].links.forEach((link, index) => {
            link.jsonData = this.isLinkRed(link, alarmList) ? jsonData[1][1][index] : jsonData[1][0][index];
          });
          this.topos[1].nodes.forEach((node, index) => {
            node.image = '/static/images/industrialScreen/' + (this.isNodeRed(node, alarmList) ? 'red' : 'green') + '_node.png';
          });
        }
      });
    }
  },
  destroyed() {

  },
}
