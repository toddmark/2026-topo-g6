import devicePanelService from "@/api/dev/devicePanelService.js";
import iconService from "@/api/icon/iconService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import metaSelect from "@/app/components/meta/select/index.vue";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import ImgSetting from "@/app/components/imgSetting";
import G6 from "@antv/g6";
import portEvent from "@/app/dev/devicePanel/g6Assets/portEvent";
import ResourceModel from "@/app/components/resource-model/index.vue";
import {randomName} from "@/utils";
import {debounce} from "lodash";
import sync from "@/app/monitor/topology/childComps/sync/sync.vue";

export default {
  name: "devicePanelEdit",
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
        manufacturer: '',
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
      resourceIdArr: [],
      // resourceClass: 'Network',
      resourceClass: 'network',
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
      showTypeOptions: [{label: '序号', value: 1}, {label: '不显示', value: 3}],
      fontColorOptions: [{label: '白色', value: '#FFFFFF'}, {label: '黑色', value: '#000000'}],
      alignOptions: [
        {
          value: "left",
          label: "左对齐",
          icon: {dark: '#icon-duiqifangshi-zuoduiqi2', light: '#icon-duiqifangshi-zuoduiqi1'},
        },
        {
          value: "right",
          label: "右对齐",
          icon: {dark: '#icon-duiqifangshi-youduiqi2', light: '#icon-duiqifangshi-youduiqi1'},
        },
        {
          value: "top",
          label: "顶部对齐",
          icon: {dark: '#icon-duiqifangshi-dingbuduiqi2', light: '#icon-duiqifangshi-dingbuduiqi1'},
        },
        {
          value: "bottom",
          label: "底部对齐",
          icon: {dark: '#icon-duiqifangshi-dibuduiqi2', light: '#icon-duiqifangshi-dibuduiqi1'},
        },
      ],
      hybridElectricLink: "", // 光电混合的电口连接
      hybridOpticalLink: "", // 光电混合的光口连接
      alignType: "",
      category: 'panel.background',
      theme: 'dark',
      hybridCode: '',
      mountNodeId: randomName(12)
    }
  },
  created() {
    this.form.id = this.$route.params.id
    this.theme = window.localStorage.getItem('theme') || 'dark'
    const _this = this
    window.addEventListener("setItemEvent", function (e) {
      if (e.key === "theme") {
        _this.theme = e.newValue
        if (_this.graph) {
          _this.repaitG6()
        }
      }
    })
    this.init()
  },
  mounted() {
  },
  watch: {
    // 'graphData.nodes': {
    //   handler() {
    //     if(this.graph) {
    //       this.graph.data(this.graphData)
    //       this.graph.render()
    //     }
    //   },
    //   deep: true
    // }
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
    }
  },
  methods: {
    init() {
      this.getData().then(() => {
        this.$nextTick(() => {
          this.initG6().then(() => {
            this.$watchPropsChange(['form'])
            this.$watch("graphData.nodes", debounce(function () {
              this.syncGraphData();
            }, 300), {
              deep: true
            })
          })
        })
      })
    },
    getData() {
      return devicePanelService.getPanel(this.form.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.resourceIdArr = this.form.resourceIds != null && this.form.resourceIds != '' ? this.form.resourceIds.split(',') : []
          this.graphData.nodes = this.form.detailModelList.map((dm, index) => ({
            id: dm.id + '',
            label: index + 1,
            type: "port-node-design",
            direction: dm.direction,
            x: dm.x,
            y: dm.y,
            portType: dm.type,

          }))
          this.syncGraphData();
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
          offsetY: 6,
          itemTypes: ['node'],
          getContent(e) {
            return `<ul class="port-context-menu-ul">
              <li data-op-type="rotate">旋转</li>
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
              _this.repaitG6WidthData()
            } else if (opType != null && opType == 'rotate') {
              const model = item.getModel()
              const node = _this.graphData.nodes.find(node => node.id === model.id)
              if (node) {
                node.direction++
                if (node.direction >= 5) {
                  node.direction = 1
                }
                item.update(node)
              }
            }
          },
        });
        this.graph = new G6.Graph({
          container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
          width: this.panelWidth - 5,
          height: this.panelHeight - 5,
          linkCenter: true,
          modes: {
            default: [
              "drag-node",
              {
                type: "click-select",
                multiple: true,
                trigger: "ctrl",
              },
            ],
          },
          nodeStateStyles: {
            // hover: {
            //   fill: "rgba(0,179,254,0.6)",
            //   lineWidth: 1,
            //   radius: 3,
            //   stroke: "#00B5FF",
            // },
            selected: {
              fill: "rgba(0,179,254,0.6)",
              lineWidth: 1,
              radius: 3,
              stroke: "#00B5FF",
            },
          },
          plugins: [grid, menu],
        });
        // const data = {
        //   nodes: [...this.graphData.nodes]
        // }
        this.graph.data(this.graphData)
        this.graph.on('afterrender', () => {
          resolve()
        })
        this.graph.render()
        // this.graph.get('canvas').set('localRefresh', false);
        // const node = this.graph.findById('-1');
        // node.lock();
        // this.graph.on('node:dblclick', (evt) => {
        //   const { item } = evt;
        //   const model = item.getModel()
        //   const node = this.graphData.nodes.find(node => node.id === model.id)
        //   if(node) {
        //     node.direction++
        //     if(node.direction >= 5) {
        //       node.direction = 1
        //     }
        //     item.update(node)
        //   }
        // })
        this.initPortEvent();
      })
    },
    repaitG6WidthData() {
      if (this.graph) {
        this.graph.data(this.graphData)
        this.graph.render()
      }
    },
    repaitG6() {
      if (this.graph) {
        this.graph.render()
      }
    },
    resizeG6() {
      if (this.graph) {
        this.graph.changeSize(this.panelWidth - 5, this.panelHeight - 5)
      }
    },
    goback() {
      if (this.unsave) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'devicePanel'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'devicePanel'
        }, true)
      }
    },
    goAdd() {
      this.$toPage({
        name: 'devicePanelAdd'
      });
    },
    syncGraphData() {
      this.form.detailModelList = this.graphData.nodes.map((node) => ({
        id: node.id.startsWith('temp_') ? undefined : JSON.parse(node.id),
        direction: node.direction,
        type: node.portType,
        x: node.x,
        y: node.y
      }))
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.form.manufacturer == '' && this.form.model == '' && this.form.resourceIds == '') {
            this.$message({
              message: '厂商型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          if (this.form.resourceIds != null && this.form.resourceIds != '') {
            this.form.manufacturer = ''
            this.form.model = ''
          } else if (this.form.manufacturer != null && this.form.manufacturer != '') {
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
          this.syncGraphData();
          devicePanelService.updatePanel(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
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
      this.repaitG6()
      this.portSettingVisible = false
    },
    uploadFile() {
      this.$refs.fileInput.click()
    },
    uploaded(e) {
      const file = e.target.files[0]
      if (file) {
        const mb = file.size / (1024 * 1024)
        if (mb > 10) {
          this.$message({
            message: '文件不能超过10M，请重新上传！',
            type: 'warning'
          });
          return
        }
        const formData = new FormData()
        formData.append('file', file)
        iconService.upload(formData, this.category).then(res => {
          if (res.status == 200) {
            this.form.background = res.data;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }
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

      updateNodes.map(item => {
        this.graph.updateItem(item.node, item.model);
      });
    },
    manufacturerChange() {
      this.form.model = ''
    },
    activeChangeColor(val) {
      this.repaitG6()
    },
    handleCommand(command) {
      this.hybridCode = command
    }
  },
};
