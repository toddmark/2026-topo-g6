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
      dataRefreshHandler: null,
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
    this.dataRefreshHandler = setInterval(() => this.loadData(), this.topoChangeSeconds * 1000);
  },
  methods: {
    loadData() {
      this.topos = this.config.topos;
      this.topos[0].links.forEach((link, index) => {
        link.jsonData = jsonData[0][0][index]
      });
      this.topos[0].nodes.forEach((node, index) => {
        node.image = '/static/images/industrialScreen/red_node.png'
      });
      this.topos[1].links.forEach((link, index) => {
        link.jsonData = jsonData[1][0][index]
      });
      this.topos[1].nodes.forEach((node, index) => {
        node.image = '/static/images/industrialScreen/red_node.png'
      });
    }
  },
  destroyed() {
    if (this.dataRefreshHandler) {
      clearInterval(this.dataRefreshHandler);
    }
  },
}
