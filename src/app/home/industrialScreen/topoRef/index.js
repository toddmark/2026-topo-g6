import industrialScreenService from '@/api/home/industrialScreenService.js';
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";

export default {
  name: "industrialScreenTopoRef",
  components: {MainTopo},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          tabChangeSeconds: 15,
          topos: [
            {
              label: '大屏1'
            },
            {
              label: '大屏2'
            }
          ]
        }
      }
    }
  },
  data() {
    return {
      topos: []
    }
  },
  mounted() {
    industrialScreenService.getTopoTree().then(res => {
      if (res.status === 200) {
        this.topos = this.config.topos;
        this.topos.forEach(topo => {
          let found = this.findTopoByLabelOrId(res.data, topo.label, topo.id);
          if (found) {
            topo.id = found.id;
            if(!topo.title){
              topo.title = topo.label;
            }
          }
        });
      }
    });
  },
  methods: {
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
    },
    changeLoading() {

    }
  },
  beforeDestroy() {

  },
}
