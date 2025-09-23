import devicePanelService from "@/api/dev/devicePanelService.js";
import iconService from "@/api/icon/iconService.js";
import modelService from "@/api/monitor/modelService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import G6 from "@antv/g6";
import portEvent from "@/app/dev/devicePanel/g6Assets/portEvent";
import ResourceModel from "@/app/components/resource-model/index.vue";
import { debounce } from "lodash";

export default {
  name: "devicePanelDetail",
  mixins: [portEvent],
  components: {metaResource, metaSelect, resourcePicker, ImgSetting, ResourceModel},
  data() {
    return {
      formName: null,
      currentTab: "basic",
      form: {
        name: '',
        flag: '1',
        label: '',
        panelType: 1,
        resourceClass: '',
        model: '',
        resourceIds: '',
        remark: '',
        showType: 3,
        fontColor: null,
        width: 400,
        height: 400,
        shardPercent: 50,
        shardType: 1,
        background: '',
        portIcon: {},
        detailModelList: [],
        scalingRate: 100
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
      resourceIdArr: [],
      // root: 'Network',
      root: 'network',
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      graph: null,
      graphData: { nodes: [] },
      dragElementType: "",
      portSettingVisible: false,
      panelTypeOptions: [{label: '网络设备', value: 1}],
      shardTypeOptions: [{label: '上', value: 1}, {label: '右', value: 2}, {label: '下', value: 3}, {label: '左', value: 4}],
      // showTypeOptions: [{label: '序号', value: 1}, {label: '端口索引', value: 2}, {label: '不显示', value: 3}],
      showTypeOptions: [{label: '序号', value: 1}, {label: '端口别名', value: 4}, {label: '不显示', value: 3}],
      fontColorOptions: [{label: '白色', value: '#FFFFFF'}, {label: '黑色', value: '#000000'}],
      mountNodeId: this.randomName(12),
      resourceClassOptions: []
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
  computed: {
    panelWidth() {
      if(this.form.shardType == 1 || this.form.shardType == 3) {
        return this.form.width
      } else {
        return this.form.width * this.form.shardPercent / 100
      }
    },
    panelHeight() {
      if(this.form.shardType == 1 || this.form.shardType == 3) {
        return this.form.height * this.form.shardPercent / 100
      } else {
        return this.form.height
      }
    }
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
      return devicePanelService.getPanel(this.form.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          if(!this.form.scalingRate) {
            this.$set(this.form, 'scalingRate', 100)
          }
          this.resourceIdArr = this.form.resourceIds != null && this.form.resourceIds != ''? this.form.resourceIds.split(','): []
          this.graphData.nodes = this.form.detailModelList.map(dm => ({
            id: dm.id + '',
            label: dm.num,
            type: "port-node-design",
            direction: dm.direction,
            x: dm.x,
            y: dm.y,
            portType: dm.type,
            width: dm.width,
            height: dm.height,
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
        width: this.panelWidth,
        height: this.panelHeight,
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
      if (this.graph) {
        this.graph.data(this.graphData)
        this.graph.render()
      }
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
      this.graph.changeSize(this.panelWidth, this.panelHeight)
    },
    goback() {
      this.$backPage({ to: { name: "devicePanel" }, close: true });
    },
    goAdd() {
      this.$toPage({
        name: 'devicePanelAdd'
      });
    },
    goEdit() {
      this.$toPage({
        name: 'devicePanelEdit',
        params: {
          id: this.form.id
        }
      }, true)
    },
    popPortSetting() {
      this.portSettingForm = JSON.parse(JSON.stringify(this.form.portIcon))
      this.$nextTick(() => {
        this.portSettingVisible = true
      })
    },
    confirmPortSetting() {
      this.form.portIcon = JSON.parse(JSON.stringify(this.portSettingForm))
      this.repaintG6()
      this.portSettingVisible = false
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },
    resourceIdArrChange(arr) {
      this.form.resourceIds = arr.join(',')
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
    resourceChange(params, params2) {
      this.form.resourceIds = params.join(',')
    }
  },
};
