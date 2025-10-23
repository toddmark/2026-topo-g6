import { copySampleArray, copyObject } from "@/utils/index";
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
import {debounce} from "lodash";

import PortAliasDialog from "./components/portAliasDialog/index.vue";
import SingleAliasDialog from "./components/singleAliasDialog/index.vue";
import { getPortAliasDialogCfg, getSingleAliasDialogCfg } from "./utils/config";
import { isTargetPortType } from "./utils/index";

export default {
  name: "devicePanelEdit",
  mixins: [portEvent],
  components: {
    metaResource,
    metaSelect,
    resourcePicker,
    ImgSetting,
    ResourceModel,
    PortAliasDialog,
    SingleAliasDialog,
  },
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
      resourceMetaArr: [],
      // root: 'Network',
      root: 'network',
      rules: {
        name: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      graph: null,
      graphData: {nodes: []},
      dragElementType: "",
      portSettingVisible: false,
      panelTypeOptions: [{label: '网络设备', value: 1}],
      shardTypeOptions: [{label: '上', value: 1}, {label: '右', value: 2}, {label: '下', value: 3}, {
        label: '左',
        value: 4
      }],
      // showTypeOptions: [{label: '序号', value: 1}, {label: '端口索引', value: 2}, {label: '不显示', value: 3}],
      showTypeOptions: [{label: '序号', value: 1}, {label: '端口别名', value: 4}, {label: '不显示', value: 3}],
      fontColorOptions: [{label: '白色', value: '#FFFFFF'}, {label: '黑色', value: '#000000'}],
      alignOptions: [
        {
          value: "centerHorizontal",
          label: "水平居中",
          icon: '#icon-duiqifangshi-shuipingjuzhong1',
        },
        {
          value: "verticalCenter",
          label: "垂直居中",
          icon: '#icon-duiqifangshi-chuizhijuzhong1',
        },
      ],
      hybridElectricLink: "", // 光电混合的电口连接
      hybridOpticalLink: "", // 光电混合的光口连接
      alignType: "",
      category: '',
      uploadCategory: '',
      hybridCode: '',
      mountNodeId: this.randomName(12),
      resourceClassOptions: [],
      showBackground: false,
      selectedItems: [],
      pcbSettingVisible: false,
      pcbSettingForm: {
        width: 340,
        height: 50
      },
      pcbNode: null,
      maxOrdinaryIndex: -1,
      maxPcbIndex: -1,
      portAliasDialogCfg: getPortAliasDialogCfg(),
      singleAliasDialogCfg: getSingleAliasDialogCfg(),
    }
  },
  created() {
    this.form.id = this.$route.params.id
    this.init()
  },
  mounted() {
  },
  watch: {
    'graphData.nodes': {
      handler() {
        if(this.graph) {
          this.unsave = true
        }
      },
      deep: true
    },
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
  computed: {
    panelWidth() {
      if (this.form.shardType == 1 || this.form.shardType == 3) {
        return this.form.width
      } else {
        return this.form.width * this.form.shardPercent / 100
      }
    },
    panelHeight() {
      if (this.form.shardType == 1 || this.form.shardType == 3) {
        return this.form.height * this.form.shardPercent / 100
      } else {
        return this.form.height
      }
    },
  },
  methods: {
    init() {
      this.getData().then(() => {
        this.showBackground = true
        if (this.form.resourceClass != null && this.form.resourceClass != '') { // 有资源类型
          if(this.form.model != null && this.form.model !== '') { // 有型号
            const ms = this.form.model.split(',')
            if(ms.length > 1) { // 多型号
              this.category = [...ms.map(m => 'board.' + this.form.resourceClass + '.' + m), 'board.common.' + this.form.id]
              this.uploadCategory = 'board.common.' + this.form.id
            } else {
              this.category = 'board.' + this.form.resourceClass + '.' + ms[0]
              this.uploadCategory = 'board.' + this.form.resourceClass + '.' + ms[0]
            }
          } else { // 无型号
            this.category = 'panel.background.' + this.form.id
            this.uploadCategory = 'panel.background.' + this.form.id
          }
        }
        this.$nextTick(() => {
          this.initG6().then(() => {
            this.$watchPropsChange(['form'])
          })
        })
      })
      this.getManufacturerOptions()
    },
    refreshG6DataGraph() {
      return this.getData().then(() => {
        if (this.form.resourceClass != null && this.form.resourceClass != '') { // 有资源类型
          if(this.form.model != null && this.form.model !== '') { // 有型号
            const ms = this.form.model.split(',')
            if(ms.length > 1) { // 多型号
              this.category = [...ms.map(m => 'board.' + this.form.resourceClass + '.' + m), 'board.common.' + this.form.id]
              this.uploadCategory = 'board.common.' + this.form.id
            } else {
              this.category = 'board.' + this.form.resourceClass + '.' + ms[0]
              this.uploadCategory = 'board.' + this.form.resourceClass + '.' + ms[0]
            }
          } else { // 无型号
            this.category = 'panel.background.' + this.form.id
            this.uploadCategory = 'panel.background.' + this.form.id
          }
        }
        this.initG6().then(() => {
          this.$nextTick(() => {
            this.unsave = false
          })
        })
      })
    },
    getData() {
      return devicePanelService.getPanel(this.form.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          if(!this.form.scalingRate) {
            this.$set(this.form, 'scalingRate', 100)
          }
          this.resourceIdArr = this.form.resourceIds != null && this.form.resourceIds != '' ? this.form.resourceIds.split(',') : []
          this.graphData.nodes = this.form.detailModelList.map(dm => {
            let labelIndex = dm.num - 1
            if(dm.type === 4) {
              if(this.maxPcbIndex < labelIndex) {
                this.maxPcbIndex = labelIndex
              }
            } else {
              if(this.maxOrdinaryIndex < labelIndex) {
                this.maxOrdinaryIndex = labelIndex
              }
            }
            return {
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
              portAlias: dm.portAlias || dm.num, // 如果端口别名为空，则使用端口号
            }
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    initG6() {
      return new Promise((resolve, reject) => {
        const grid = new G6.Grid();
        if (this.graph) {
          this.graph.destroy();
        }
        const _this = this
        const menu = new G6.Menu({
          className: 'port-context-menu',
          offsetX: 6,
          offsetY: -20,
          itemTypes: ['node'],
          getContent(e) {
            return `<ul class="port-context-menu-ul">
              <li data-op-type="top">朝上</li>
              <li data-op-type="right">朝右</li>
              <li data-op-type="down">朝下</li>
              <li data-op-type="left">朝左</li>
              <li data-op-type="del">删除</li>
            </ul>`
          },
          handleMenuClick(target, item) {
            const opType = target.dataset['opType']
            if (opType != null && opType == 'del') {
              const model = item.getModel()
              const index = _this.graphData.nodes.findIndex(node => node.id === model.id)
              if (index >= 0) {
                _this.graphData.nodes.splice(index, 1)
              }
              _this.repaintG6WidthData()
            } else if(opType != null) {
              const model = item.getModel()
              const node = _this.graphData.nodes.find(node => node.id === model.id)
              if (node) {
                let direction = 1
                switch(opType) {
                  case 'top':
                    direction = 1
                    break
                  case 'right':
                    direction = 2
                    break
                  case 'down':
                    direction = 3
                    break
                  case 'left':
                    direction = 4
                    break
                  default:
                    direction = 1
                    break
                }
                _this.graph.get('canvas').set('localRefresh', false)
                if(!_this.selectedItems || _this.selectedItems.length == 0 || _this.selectedItems.findIndex(ele => ele.getModel().id === node.id) < 0) { // 没框选或者不在框选元素中
                  node.direction = direction
                  item.update(node)
                } else { // 框选多个元素，选择任何一个旋转，则一起旋转
                  _this.selectedItems.forEach(ele => {
                    const eleModel = ele.getModel()
                    eleModel.direction = direction
                    ele.update(eleModel)
                  })
                }
                setTimeout(() => {
                  _this.graph.get('canvas').set('localRefresh', true)
                }, 0)
              }

            }
          },
        });
        this.graph = new G6.Graph({
          container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
          width: this.panelWidth,
          height: this.panelHeight,
          linkCenter: true,
          modes: {
            default: [
              "drag-node",
              {
                type: "click-select",
                multiple: true,
                trigger: "ctrl",
              },
              {
                type: "brush-select",
                trigger: "ctrl",
              }
            ],
          },
          nodeStateStyles: {
            selected: {
              fill: "rgba(0,179,254,0.6)",
              lineWidth: 4,
              stroke: "#00B5FF",
            },
          },
          plugins: [grid, menu],
        });
        this.graph.data(this.graphData)
        this.graph.on('afterrender', () => {
          resolve()
        })
        this.graph.on('nodeselectchange', (e) => {
          this.selectedItems = e.selectedItems.nodes
          this.selectedItems.forEach(item => {
            item.toFront()
          })
        })
        this.graph.on('port-pcb-design-shape:dblclick', (e) => {
          this.pcbNode = e.item
          this.pcbSettingForm.width = e.item.getModel().width
          this.pcbSettingForm.height = e.item.getModel().height
          this.pcbSettingForm.num = e.item.getModel().label
          this.pcbSettingVisible = true
        })

        this.graph.on("node:dblclick", (e) => {
          this.openSingleAliasDialog({
            data: e.item.getModel()
          })
        })
        this.graph.render()
        this.initPortEvent();
      })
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
      if (this.graph) {
        this.graph.changeSize(this.panelWidth, this.panelHeight)
      }
    },
    goback() {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({ to: { name: "devicePanel" }, close: true });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({ to: { name: "devicePanel" }, close: true });
      }
    },
    goAdd() {
      this.$toPage({
        name: 'devicePanelAdd'
      });
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.form.resourceClass == '' && this.form.model == '' && this.form.resourceIds == '') {
            this.$message({
              message: '资源类型，型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          if (this.form.resourceIds != null && this.form.resourceIds != '') {
            this.form.resourceClass = ''
            this.form.model = ''
          } else if (this.form.resourceClass != null && this.form.resourceClass != '') {
            this.form.resourceIds = ''
          }
          if (this.form.label == '') {
            this.form.label = this.form.name
          }
          const codes = []
          if (this.form.background != null && this.form.background != '') {
            codes.push(this.form.background)
          }
          if (this.form.portIcon != null) {
            if (this.form.portIcon.electric.working != null || this.form.portIcon.electric.working != '') {
              codes.push(this.form.portIcon.electric.working)
            }
            if (this.form.portIcon.electric.notWorking != null || this.form.portIcon.electric.notWorking != '') {
              codes.push(this.form.portIcon.electric.notWorking)
            }
            if (this.form.portIcon.electric.shutDown != null || this.form.portIcon.electric.shutDown != '') {
              codes.push(this.form.portIcon.electric.shutDown)
            }

            if (this.form.portIcon.optical.working != null || this.form.portIcon.optical.working != '') {
              codes.push(this.form.portIcon.optical.working)
            }
            if (this.form.portIcon.optical.notWorking != null || this.form.portIcon.optical.notWorking != '') {
              codes.push(this.form.portIcon.optical.notWorking)
            }
            if (this.form.portIcon.optical.shutDown != null || this.form.portIcon.optical.shutDown != '') {
              codes.push(this.form.portIcon.optical.shutDown)
            }

            if (this.form.portIcon.hybrid.working != null || this.form.portIcon.hybrid.working != '') {
              const imgCodes = this.form.portIcon.hybrid.working.split(',')
              imgCodes.forEach(code => {
                codes.push(code)
              })
            }
            if (this.form.portIcon.hybrid.notWorking != null || this.form.portIcon.hybrid.notWorking != '') {
              codes.push(this.form.portIcon.hybrid.notWorking)
            }
            if (this.form.portIcon.hybrid.shutDown != null || this.form.portIcon.hybrid.shutDown != '') {
              codes.push(this.form.portIcon.hybrid.shutDown)
            }
          }
          if (codes.length > 0) {
            await iconService.batchConfirmUpload(codes)
          }
          this.form.detailModelList = this.graphData.nodes.map((node) => ({
            id: node.id.startsWith('temp_') ? undefined : JSON.parse(node.id),
            direction: node.direction,
            type: node.portType,
            x: node.x,
            y: node.y,
            width: node.width,
            height: node.height,
            num: node.label,
            portAlias: node.portAlias || node.label,
          }))
          devicePanelService.updatePanel(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.refreshG6DataGraph()
            } else {
              // this.$message.error(res.message)
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    popPortSetting() {
      this.portSettingForm = JSON.parse(JSON.stringify(this.form.portIcon))
      this.hybridElectricLink = ""
      this.hybridOpticalLink = ""
      const hybridWorkingImgs = this.portSettingForm['hybrid'].working
      if (hybridWorkingImgs != null && hybridWorkingImgs != '') {
        this.hybridElectricLink = hybridWorkingImgs.split(',')[0] || ""
        this.hybridOpticalLink = hybridWorkingImgs.split(',')[1] || ""
        this.hybridCode = this.hybridElectricLink
      }
      this.$nextTick(() => {
        this.portSettingVisible = true
      })
    },
    confirmPortSetting() {
      this.form.portIcon = JSON.parse(JSON.stringify(this.portSettingForm))
      this.form.portIcon['hybrid'].working = this.hybridElectricLink + ',' + this.hybridOpticalLink
      this.repaintG6()
      this.portSettingVisible = false
    },
    confirmPcbSetting() {
      const node = this.graphData.nodes.find(node => node.id === this.pcbNode.getModel().id)
      if (node) {
        node.width = this.pcbSettingForm.width
        node.height = this.pcbSettingForm.height
        node.label = this.pcbSettingForm.num
        this.pcbNode.update(node)
      }
      this.pcbSettingVisible = false
    },
    pcbSettingClose() {
      this.pcbNode = null
      this.pcbSettingVisible = false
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
    changeAlignType(item) {
      this.alignType = item.value;
      const nodes = this.graph.findAllByState('node', 'selected');
      if (nodes.length < 2) {
        this.$message.warning('请选中至少两个节点');
        return;
      }
      const updateNodes = this.getAlignType(this.alignType, nodes);

      const selectNodes = this.graph.findAllByState("node", "selected");
      selectNodes.forEach((item) => {
        item.clearStates("selected");
      });
      console.log('updateNodes:', updateNodes);
      updateNodes.map(item => {
        this.graph.updateItem(item.node, item.model);
      });
    },
    manufacturerChange() {
      this.form.model = ''
    },
    activeChangeColor(val) {
      this.repaintG6()
    },
    handleCommand(command) {
      this.hybridCode = command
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
      this.resourceMetaArr = params2 && params2.length > 0? params2.map(param => param.metaClass): []
      this.form.resourceIds = params.join(',')
      if (this.resourceIdArr != null && this.resourceIdArr != '') { // 有资源
        if(this.resourceIdArr.length > 1) { // 多个资源
          this.category = [...this.resourceMetaArr.map(meta => 'board.' + meta), 'board.common.' + this.form.id]
          this.uploadCategory = 'board.common.' + this.form.id
        } else {
          this.category = 'board.' + this.resourceMetaArr[0]
          this.uploadCategory = 'board.' + this.resourceMetaArr[0]
        }
      }
    },
    openPortAliasDialog() {
      this.portAliasDialogCfg.visible = true;
      this.portAliasDialogCfg.list = copySampleArray(
        this.graphData.nodes
      ).filter((item) => isTargetPortType(item.portType));
    },
    closePortAliasDialog() {
      this.portAliasDialogCfg = getPortAliasDialogCfg();
    },
    confirmPortAliasDialog(args = {}) {
      const { list } = args;
      this.closePortAliasDialog();

      this.graphData.nodes = list;
      this.repaintG6();
    },
    openSingleAliasDialog(args = {}) {
      const { data } = args;

      if (!isTargetPortType(data.portType)) {
        return
      }

      this.singleAliasDialogCfg.visible = true;
      this.singleAliasDialogCfg.title = `序号${data.label}-端口别名`;
      this.singleAliasDialogCfg.data = copyObject(data);
    },
    closeSingleAliasDialog() {
      this.singleAliasDialogCfg = getSingleAliasDialogCfg();
    },
    confirmSingleAliasDialog(args = {}) {
      const { data } = args;
      this.closeSingleAliasDialog();

      this.graphData.nodes = this.graphData.nodes.map(item => {
        if (item.id === data.id) {
          return data
        }
        return item
      })

      this.repaintG6();
    },
  },
};
