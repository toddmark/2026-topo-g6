import faultAnalyzerService from "@/api/monitor/faultAnalyzerService.js";
import analysisItemService from '@/api/monitor/analysisItemService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import analysisItemAdd from '@/app/monitor/moSetting/analysisItem/analysisItemAdd.vue'
import {debounce} from "lodash";

export default {
  name: 'faultAnalyzerDetail',
  components: {
    resourceMeta,
    analysisItemAdd
  },
  data() {
    return {
      root: '',
      form: {
        id: 1,
        type: "ALARM",
        analyzers: [],
        description: "",
        label: "",
        lastTime: null,
        resourceClass: "",
        runningCount: 0,
        state: null,
      },
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        analyzers: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      faultAnalyzerOptions: [
        {value: "ALARM", label: "性能告警"}
      ],

      tableConfig: {
        columns: [
          {name: "label", label: "名称", width: 100, sortable: false},
          {name: "type", label: "类型", width: 100, type: 'enum', options: [{label: '指标', value: 'INDICATOR'}, {label: '数据流', value: 'DATA_FLOW'}], sortable: false},
          {name: "resourceClass", label: "资源类型", width: 100, type: 'meta', sortable: false},
          {name: "alias", label: "别名", width: 100, sortable: false},
        ],
        sort: {},
      },
      tableLoaded: true,
      tempAnalyzerItems: []
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.getData()
  },

  methods: {
    getData() {
      return faultAnalyzerService.getFaultAnalyzer(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.tempAnalyzerItems = this.form.analyzers.map(analyzer => ({
            alias: analyzer.alias,
            id: analyzer.id,
            label: analyzer.label,
            type: analyzer.type,
            resourceClass: analyzer.resourceClass,
          }))
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "faultAnalyzer",
        },
        close: true,
      });
    },
    faultAnalyzerAdd() {
      this.$toPage({
        name: 'faultAnalyzerAdd'
      });
    },
    faultAnalyzerEdit() {
      this.$toPage({
        name: 'faultAnalyzerEdit',
        params: {
          id: this.form.id
        }
      }, true);
    },
    refreshTable() {
      this.tableLoaded = false;
      this.$nextTick(() => {
        this.tableLoaded = true;
      });
    },
  },
};
