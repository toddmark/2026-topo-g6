import LeftTable from "../LeftTable/index.vue";
import RightTable from "../RightTable/index.vue";

export default {
  name: "LinkageDialog",
  components: {
    LeftTable,
    RightTable,
  },
  props: {
  },
  data() {
    return {
      list: [],
      subList: [],
	    leftColumn: [],
      rightColumn: [],
      title: '',
      visible: false
    };
  },
  methods: {
    rowClick({ row }) {
      this.subList = Array.isArray(row.flowData.data) ? row.flowData.data : [];
    },
    close() {
      this.visible = false
      this.list = []
      this.subList = []
	    this.leftColumn = []
      this.rightColumn = []
    },
    showTable(data, nodeInfo) {
      this.title = nodeInfo.label
      this.leftColumn = [
        {
          name: "level",
          label: "等级",
          type: "template",
          enum: "fa_level",
          sortable: false,
        },
        { name: nodeInfo.item, label: nodeInfo.label, sortable: false },
        { name: "value", label: "值", type: "template", sortable: false },
      ]
      this.list = data.map(d => ({
        level: d.level,
        [nodeInfo.item]: d.index,
        value: d.value,
        unit: nodeInfo.unit,
        flowData: d.flowData
      }))
      this.rightColumn = data[0].flowData.columns
      this.subList = Array.isArray(data[0].flowData.data) ? data[0].flowData.data : []
      this.visible = true;
    },
  },
};
