import LeftTable from "../LeftTable/index.vue";
import RightTable from "../RightTable/index.vue";
import analysisResultService from '@/api/monitor/analysisResultService.js';

export default {
  name: "LinkageDialog",
  components: {
    LeftTable,
    RightTable,
  },
  props: {
    formId: {
      type: [Number, String]
    }
  },
  data() {
    return {
      list: [],
      subList: [],
	    leftColumn: [],
      rightColumn: [],
      title: '',
      visible: false,
      rightLoading: false
    };
  },
  methods: {
    rowClick({ row }) {
      if(row.hasFlow && row.flowData == null) {
        this.rightLoading = true
        analysisResultService.getFlowByUuid(this.formId, row.uuid).then(res => {
          if (res.status === 200) {
            const page = res.data.data
            this.subList = Array.isArray(page) ? page : [];
          } else {
            this.$errorTip(res.message)
          }
        }).finally(() => {
          this.rightLoading = false
        })
      } else {
        if(row.flowData == null || row.flowData.data == null) {
          this.subList = []
        } else {
          this.subList = Array.isArray(row.flowData.data) ? row.flowData.data : [];
        }
      }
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
        flowData: d.flowData,
        hasFlow: d.hasFlow,
        uuid: d.uuid
      }))
      this.rightColumn = nodeInfo.flowColumns
      if(data.length === 0) {
        this.subList = []
        this.visible = true;
      } else if(data[0].hasFlow && data[0].flowData == null) {
        this.rightLoading = true
        this.visible = true;
        analysisResultService.getFlowByUuid(this.formId, data[0].uuid).then(res => {
          if (res.status === 200) {
            const page = res.data.data
            this.subList = Array.isArray(page) ? page : [];
          } else {
            this.$errorTip(res.message)
          }
        }).finally(() => {
          this.rightLoading = false
        })
      } else {
        this.subList = Array.isArray(data[0].flowData && data[0].flowData.data) ? data[0].flowData.data : []
        this.visible = true;
      }
    },
  },
};
