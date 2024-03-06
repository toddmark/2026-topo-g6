import industrialScreenService from '@/api/home/industrialScreenService.js';
import { jsonData } from './json/json.js';
import IndustrialScreenTopoLink from "@/app/home/industrialScreen/topo/link/index.vue";
import IndustrialScreenTopoNode from "@/app/home/industrialScreen/topo/node/index.vue";

export default {
  name: "industrialScreenTopo",
  components: {IndustrialScreenTopoLink,IndustrialScreenTopoNode},
  props: {
    dataRefreshSeconds: {
      type: Number,
      default: 15
    },
    config: {
      type: Object,
      default: () => {
        return {
          nodes: [],
          links: []
        }
      }
    }
  },
  data() {
    return {
      dataRefreshHandler: null,
      nodes: this.config.nodes,
      links: this.config.links,
      isReady :false,
    }
  },
  mounted() {
    this.loadData();
    this.dataRefreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    loadData() {
      this.isReady = false;
      this.links.forEach((link,index)=>{
        link.jsonData = jsonData[0][index]
      });
      this.nodes.forEach((node,index)=>{
        node.image = '/static/images/industrialScreen/red_node.png'
      });
      this.isReady = true;
    }
  },
  destroyed() {
    if (this.dataRefreshHandler) {
      clearInterval(this.dataRefreshHandler);
    }
  },
}
