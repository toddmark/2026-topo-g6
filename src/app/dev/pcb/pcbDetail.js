import boardCardService from "@/api/dev/boardCardService.js";
import iconService from "@/api/icon/iconService.js";
import modelService from "@/api/monitor/modelService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import G6 from "@antv/g6";
import pcbEvent from "@/app/dev/pcb/g6Assets/pcbEvent";
import ResourceModel from "@/app/components/resource-model/index.vue";
import { debounce } from "lodash";

export default {
  name: "devicePanelDetail",
  mixins: [pcbEvent],
  components: {metaResource, ImgSetting, ResourceModel},
  data() {
    return {
      formName: null,
      currentTab: "basic",
      form: {
        flag: '1',
        resourceClass: '',
        model: '',
        remark: '',
        showType: 3,
        fontColor: null,
        width: 700,
        height: 120,
        background: '',
        portIcon: {},
        detailModelList: []
      },
      portSettingForm: {
        electric: {
          height: 40,
          id: null,
          notWorking: "electricWarn",
          panelId: null,
          shutDown: "electricException",
          type: 2,
          width: 40,
          working: "electricNormal"
        },
        hybrid: {
          height: 40,
          id: null,
          notWorking: "hybridWarn",
          panelId: null,
          shutDown: "hybridException",
          type: 3,
          width: 80,
          working: "hybridNormal"
        },
        optical: {
          height: 40,
          id: null,
          notWorking: "opticalWarn",
          panelId: null,
          shutDown: "opticalException",
          type: 1,
          width: 40,
          working: "opticalNormal"
        }
      },
      root: 'switch',
      rules: {
        model: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      graph: null,
      graphData: { nodes: [] },
      dragElementType: "",
      portSettingVisible: false,
      showTypeOptions: [{label: '序号', value: 1}, {label: '端口别名', value: 4}, {label: '不显示', value: 3}],
      fontColorOptions: [{label: '白色', value: '#FFFFFF'}, {label: '黑色', value: '#000000'}],
      mountNodeId: this.randomName(12),
      resourceClassOptions: [],
    }
  },
  created() {
    this.form.id = this.$route.params.id
    this.init()
  },
  mounted() {
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  methods: {
    init() {
      this.getData().then(() => {
        this.$nextTick(() => {
          this.initG6()
        })
      })
      this.getManufacturerOptions()
    },
    getData() {
      return boardCardService.getBoardCard(this.form.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.graphData.nodes = this.form.detailModelList.map((dm, index) => ({
            id: dm.id + '',
            label: dm.num,
            type: "pcb-node-design",
            direction: dm.direction,
            x: dm.x,
            y: dm.y,
            portType: dm.type,
            portIcon: this.form.portIcon,
            showType: this.form.showType,
            fontColor: this.form.fontColor,
            portAlias: dm.portAlias,
          }))
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    initG6() {
      const grid = new G6.Grid();
      if (this.graph) {
        this.graph.destroy();
      }
      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: this.form.width,
        height: this.form.height,
        linkCenter: true,
        nodeStateStyles: {
          selected: {
            fill: "rgba(0,179,254,0.6)",
            lineWidth: 2,
            radius: 3,
            stroke: "#00B5FF",
          },
        },
        plugins: [grid],
      });
      this.graph.data(this.graphData)
      this.graph.render()
      this.initPortEvent();
    },
    repaintG6WidthData() {
      this.graph.data(this.graphData)
      this.graph.render()
    },
    repaintG6() {
      if (this.graph) {
        this.graphData.nodes.forEach(node => {
          node.portIcon = this.form.portIcon
          node.showType = this.form.showType
          node.fontColor = this.form.fontColor
        })
        this.graph.render()
      }
    },
    resizeG6() {
      this.graph.changeSize(this.form.width, this.form.height)
    },
    goback() {
      this.$backPage({ to: { name: "pcb" }, close: true });
    },
    goAdd() {
      this.$toPage({
        name: 'pcbAdd',
        params: {
          resourceClass: this.form.resourceClass
        }
      });
    },
    goEdit() {
      this.$toPage({
        name: 'pcbEdit',
        params: {
          id: this.form.id
        }
      }, true)
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },
    getManufacturerOptions() {
      return modelService.queryMetaClasses().then((res) => {
        if (res.status == 200) {
          this.resourceClassOptions = res.data.map(item => ({
            label: item.label,
            value: item.name
          }))
        }
      });
    },
  },
};
