import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";
import discoveryMixin from "@/app/resource/db/discoveryMixin.js"
import { getArray, getObject, getString } from "@/utils/index";
import metaResource from "@/app/components/meta/resource/index.vue";
import UploadExcel from '@/components/element-admin/UploadExcel/index.vue'
import ImportDialog from "./components/importDialog/index.vue";
import ImportManagementInfoDialog from "./components/importManagementInfoDialog/index.vue";
import {
  getImportDialogConfig,
  getImportManagementInfoDialogConfig,
  label2KeyForImport,
  filterLabel2Key,
  filterColumns,
} from "./utils/config";
import { formatImportList } from "./utils/format";
import { getByIp } from "./utils/request";

export default {
  props: {},
  mixins: [discoveryMixin],
  components: {
    metaResource,
    UploadExcel,
    ImportDialog,
    ImportManagementInfoDialog,
  },
  computed: {
    notAbstract() {
      return this.current.abstraction == "0";
    },
    showImportManagementInfoBtn() {
      let ifExcludeResourceClass = false;

      if (
        ["hubDevice", "macDevice", "device"].includes(this.current.name) ||
        this.__isMeta(this.current.name, "Link") ||
        this.__isMeta(this.current.name, "Subnet")
      ) {
        ifExcludeResourceClass = true;
      }

      return !ifExcludeResourceClass;
    },
    showImportBtn() {
      let ifIncludeResourceClass = false;

      if (
        ["database", "middleware"].some((resourceClass) =>
          this.__isMeta(this.current.name, resourceClass)
        )
      ) {
        ifIncludeResourceClass = true;
      }

      return ifIncludeResourceClass;
    },
    showExport() {
      if (['network', 'switch', 'ipDevice'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 2 && ['server', 'webcam', 'plc', 'PhysicalLink'].includes(this.current.name)) {
        return true
      } else if (this.currentNode.level == 3 && this.currentNode.parent && ['switch', 'server', 'webcam', 'plc', 'PhysicalLink'].includes(this.currentNode.parent.data.name)) {
        return true
      } else if (
        ["database", "middleware"].some((resourceClass) =>
          this.__isMeta(this.current.name, resourceClass)
        )
      ) {
        return true
      }
      return false
    },
    resourceMetaIgnore() {
      const row = getObject(this.changeMeta.ip);
      const metaClass = getString(row._originalMetaClass);

      if (!metaClass) return "";

      const ifMetaClassExtendWebCam = this.__isMeta(metaClass, "webcam");

      if (ifMetaClassExtendWebCam) {
        return metaClass;
      } else {
        return "";
      }
    },
  },
  created() {
  },
  mounted() {
    this.cacheHosts().then(() => {
      this.refreshTree();
    })
  },
  data() {
    return {
      filterText: "",
      treeProps: {
        children: 'children', label: (data) => {
          return data.label + " (" + data.count + ")"
        }
      },
      metaTree: null,
      tableLoaded: false,
      current: null,
      currentNode: null,
      formName: "",
      page: [],
      tableConfig: null,
      add: {
        visible: false,
        meta: ""
      },
      changeMeta: {
        visible: false,
        id: null,
        ip: {},
        links: []
      },
      changeMetaRules: {
        'ip.label': [
          { required: true, message: '不能为空', trigger: 'blur'  }
        ],
        'ip.metaClass': [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
      },
      selectMetaAdd: {
        visible: false,
        meta: '',
        formName: ''
      },
      selectMetaAddRules: {
        meta: [
          { required: true, message: '不能为空', trigger: 'change'  }
        ],
      },
      isExport: false,
      exportResourceLoading: false,
      hosts: {},
      importBtnLoading: false,
      importDialogConfig: getImportDialogConfig(),
      importManagementInfoDialogConfig: getImportManagementInfoDialogConfig(),
      currentSearchModel: {},
      ipFilter: '',
      ipTableVisible: false,
      ipTableConfig: {
        selectMode: false,
        tableHeight: 408,
        columns: [
          { name: "metaClass", label: "资源类型", type: 'meta', width:150, widthFixed: true},
          { name: "label", label: "资源名称", width:150},
          { name: "ip", label: "管理IP", type:"ip", width:160, widthFixed: true},
          { name: "ips", label: "IP地址", type: "template", width:300, sortable:false },
        ],
        operation: {
          width: 70,
          actions: [
            {
              name: "discovery",
              label: "刷新",
              icon: "&#xe67b;",
              hide: true,
              act: this.rowAction,
              validate: this.validateDiscovery
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
              act: this.toResourceEdit
            },
          ]
        },
        pageNum: 1,
        pageSize: 10,
        sort: {},
        colName: '',
        orderRank: ''
      },
      ipPage: [],
      ipPageCopy: []
    }
  },
  methods: {
    refreshTree() {
      resourceService.tree().then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            this.paintTree(res.data);
            if (this.current == null) {
              this.current = this.metaTree[0];
            }
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.current.name);
              this.$nextTick(() => {
                this.currentNode = this.$refs.tree.getNode(this.current.name)
              })
            });
          }
        } else {
          this.$errorTip(res.message)
        }
      }).catch(err => {
      })
    },
    refreshPage() {
      this.cacheHosts().then(() => {
        this.$refs.table.reloadData()
      })
    },
    paintTree(data) {
      let arr = data[0].children;
      let ps = this.$store.getters.permissions;
      let temp = {};
      for (let p of ps) {
        temp[p] = true;
      }
      this.metaTree = this.walk(arr, temp);
    },
    walk(arr, temp) {
      let res = [];
      if (arr.length > 0) {
        for (let meta of arr) {
          if(meta.settings.hidden) {
            meta.children = []
            res.push(meta);
          } else {
            const hasPermission = temp["cmdb:resource:" + meta.name + ":view"] || this.$ifLikeAdministrator();
            if (hasPermission) {
              const children = meta.children
              meta.children = []
              res.push(meta);
              if(children && children.length > 0) {
                meta.children = this.walk(children, temp);
              }
            }
          }
        }
      }
      return res;
    },
    metaChange(data, node) {
      this.current = data;
      this.currentNode = node
    },
    loadPage(model) {
      this.currentSearchModel = JSON.parse(JSON.stringify(model));

      if (!this.isExport) {
        formDataService.page(this.formName, model, this.current.name).then(res => {
          if (res.status == 200) {
            this.page = getArray(res.data?.rows);
            this.tableConfig.total = res.data.total;
            this.page.forEach(p => {
              if(Object.hasOwn(p, 'hostId') && p.hostId != null && p.hostId !== '') {
                if(Object.hasOwn(this.hosts, p.hostId)) {
                  this.$set(p, 'hostLabel', this.hosts[p.hostId].label)
                  this.$set(p, 'hostMetaClass', this.hosts[p.hostId].metaClass)
                }
              }
            })
          } else {
            // this.$message.error("数据读取失败:" + res.message);
            this.$errorTip("数据读取失败:" + res.message);
          }
        }).catch(err => {
          // this.$message.error("数据读取失败:" + err);
          this.$errorTip("数据读取失败:" + err);
        });
      } else {
        this.isExport = false
        const config = { metaClass: this.current.name, ...model }
        this.exportResourceLoading = true
        resourceService.downloadResource(config).finally(() => {
          this.exportResourceLoading = false
        })
      }
    },
    addClick() {
      if(this.notAbstract) {
        this.$toPage({ name: "resourceAdd", params: { meta: this.current.name }, query: { form: this.formName } });
      } else {
        this.selectMetaAdd.visible = true;
      }
    },
    closeSelectMetaAdd() {
      this.selectMetaAdd.visible = false;
      this.selectMetaAdd.meta = '';
      this.selectMetaAdd.formName = '';
    },
    confirmSelectMetaAdd() {
      this.$refs.selectMetaAddForm.validate(valid => {
        if(valid) {
          this.selectMetaAdd.formName = this.__getMetaForm(this.selectMetaAdd.meta, "RESOURCE", "config");
          this.selectMetaAdd.visible = false;
          this.$toPage({ name: "resourceAdd", params: { meta: this.selectMetaAdd.meta }, query: { form: this.selectMetaAdd.formName } });
        } else {
          return false;
        }
      })
    },
    batchDelete() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$warn("请选择需要删除的资源!");
        return
      }
      this.$hiteConfirm('确认删除选中的资源吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        formDataService.deletes(this.formName, selection).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        })
      }).catch(() => {
      })
    },
    rowAction(row, index, action) {
      if (action === "discovery") {
        this.openResourceDiscovery(row);
      } else if (action === "edit") {
        this.editAction(row);
      } else if (action === "changeMeta") {
        this.changeMetaAction(row);
      } else if (action === "delete") {
        this.$hiteConfirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.deleteAction(row);
        }).catch(() => {
        })
      }
    },
    editAction(row) {
      this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass } });
    },
    toResourceEdit(row) {
      this.closeIpTableDialog()
      this.$nextTick(() => {
        this.$toPage({ name: "resourceEdit", params: { id: row.id, meta: row.metaClass } });
      })
    },
    changeMetaAction(row) {
      this.changeMeta.id = row.id;
      this.changeMeta.ip = JSON.parse(JSON.stringify(row));
      this.changeMeta.ip._originalMetaClass = this.changeMeta.ip.metaClass;
      this.changeMeta.ip.metaClass = "hikcam";
      let model = { metaClass: "Link", pageSize: 100 };
      model.filters = [
        this.__newFilter({ column: "fromId", comparison: "EQ", params: this.changeMeta.id, condition: "OR" }),
        this.__newFilter({ column: "toId", comparison: "EQ", params: this.changeMeta.id, condition: "OR" }),
      ];

      resourceService.page(model).then(res => {
        if (res.status == 200) {
          this.changeMeta.links = res.data.rows;
        } else {
          this.$errorTip("链路读取失败:" + res.message);
        }
      }).catch(err => {
        this.$errorTip("链路读取失败:" + err);
      });
      this.changeMeta.visible = true;
    },
    deleteAction(row) {
      formDataService.deletes(this.formName, row.id).then(res => {
        if (res.status == 200) {
          this.$success("删除成功");
        } else {
          // this.$message.error("删除失败:" + res.message);
          this.$errorTip("删除失败:" + res.message);
        }
      }).catch(err => {
        // this.$message.error("删除失败:" + err);
        this.$errorTip("删除失败:" + err);
      })
    },
    closeChange() {
      this.changeMeta.visible = false;
      this.changeMeta.id = null;
      this.changeMeta.ip = {};
      this.changeMeta.links = [];
    },
    confirmChange() {
      this.$refs.changeMetaForm.validate(valid => {
        if(valid) {
          this.doConfirmChange()
        } else {
          return false
        }
      })
    },
    async doConfirmChange() {
      let dRes = await resourceService.deletes(this.changeMeta.id);
      if (dRes.status == 200) {
        this.changeMeta.ip.id = null;
        this.changeMeta.ip.name = null;
        let cRes = await resourceService.create(this.changeMeta.ip);
        if (cRes.status == 200) {
          let id = cRes.data.id;
          for (let link of this.changeMeta.links) {
            let data = JSON.parse(JSON.stringify(link));
            data.id = null;
            data.name = null;
            if (data.fromId == this.changeMeta.id) {
              data.fromId = id;
              data.fromClass = cRes.metaClass;
            }
            if (data.toId == this.changeMeta.id) {
              data.toId = id;
              data.toClass = cRes.metaClass;
            }
            let x = await resourceService.create(data);
            if(x.status != 200){
              this.$errorTip("创建链路失败:" + x.message);
            }
          }
          this.$success("修改成功！");
          this.closeChange();
        } else {
          this.$errorTip("创建失败:" + cRes.message);
        }
      } else {
        this.$errorTip("删除失败:" + dRes.message);
      }
    },
    async importSuccess(data) {
      const label2Key = filterLabel2Key({
        header: data.header,
        label2Key: label2KeyForImport,
      })
      const results = getArray(data.results);
      const { formatedList } = formatImportList({
        list: results,
        label2Key,
      });
      this.importDialogConfig.tableConfig.columns = filterColumns({
        columns: this.importDialogConfig.tableConfig.columns,
        label2Key,
      });
      this.importBtnLoading = true;

      try {
        const { ipList, res } = await getByIp({
          list: formatedList,
          metaClass: this.current.name,
        });

        this.importDialogConfig.list = ipList;

        if (res.status === 200) {
          this.importDialogConfig.visible = true;
        } else {
          this.$errorTip(res.message || "查询失败");
        }
      } catch (err) {
        console.error(err);
      }
      
      this.importBtnLoading = false;
    },
    closeImportDialog() {
      this.importDialogConfig = getImportDialogConfig();
    },
    exportResource() {
      this.isExport = true
      this.$refs.table.reloadData()
      this.$nextTick(() => {
        this.isExport = false
      })
    },
    getWorkingStateColor(status) {
      if (status == "online") {
        return "online-color"
      } else if (status == "offline") {
        return "offline-color"
      } else {
        return "unknown-color"
      }
    },
    cacheHosts() {
      let model = {
        ageNum: 1,
        pageSize: 100000,
        sort: {
          column: "updatedTime",
          order: "desc"
        },
        metaClass: "host"
      }
      return resourceService.page(model).then(res => {
        this.hosts = {}
        if (res.status == 200) {
          const hosts = getArray(res.data.rows);
          hosts.forEach(h => {
            this.hosts[h.id] = {
              id: h.id,
              label: h.label,
              metaClass: h.metaClass
            }
          }) 
        }
      }).catch(() => {
        this.hosts = {}
      })
    },
    openImportManagementInfoDialog() {
      this.importManagementInfoDialogConfig.visible = true;
    },
    closeImportManagementInfoDialog() {
      this.importManagementInfoDialogConfig = getImportManagementInfoDialogConfig();
    },
    openIpTableDialog() {
      this.ipFilter = ''
      this.ipTableConfig.pageNum = 1
      this.ipTableConfig.pageSize = 10
      this.ipTableConfig.colName = ''
      this.ipTableConfig.orderRank = ''
      this.ipPage = []
      this.ipPageCopy = []
      this.ipTableVisible = true
    },
    closeIpTableDialog() {
      this.ipFilter = ''
      this.ipTableConfig.pageNum = 1
      this.ipTableConfig.pageSize = 10
      this.ipTableConfig.colName = ''
      this.ipTableConfig.orderRank = ''
      this.ipPage = []
      this.ipPageCopy = []
      this.ipTableVisible = false
    },
    getIpPage() {
      if(this.ipFilter == null || this.ipFilter === '') {
        this.$warn("请输入IP搜索条件!");
        return
      }
      const dotReg = /^[\.]+$/
      if(dotReg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件不能全是'.'");
        return
      }
      const reg = /^[0-9\.]+$/
      if(!reg.exec(this.ipFilter)) {
        this.$warn("IP搜索条件只能输入数字和'.'");
        return
      }
      resourceService.searchByIp(this.ipFilter).then(res => {
        if(res.status == 200) {
          if(res.data) {
            this.ipPage = res.data
            // this.ipPage[0].ips = [
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.0.254",
            //     "portName": "Vlan-interface10",
            //     "networkAddress": "10.1.0.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.0.255",
            //     "createdBy": "dev",
            //     "port": 18654,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4283,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.1.254",
            //     "portName": "Vlan-interface11",
            //     "networkAddress": "10.1.1.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.1.255",
            //     "createdBy": "dev",
            //     "port": 18655,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4289,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.2.254",
            //     "portName": "Vlan-interface12",
            //     "networkAddress": "10.1.2.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.2.255",
            //     "createdBy": "dev",
            //     "port": 18656,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4293,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.3.254",
            //     "portName": "Vlan-interface13",
            //     "networkAddress": "10.1.3.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.3.255",
            //     "createdBy": "dev",
            //     "port": 18657,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4296,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.4.254",
            //     "portName": "Vlan-interface14",
            //     "networkAddress": "10.1.4.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.4.255",
            //     "createdBy": "dev",
            //     "port": 18658,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4299,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.5.254",
            //     "portName": "Vlan-interface15",
            //     "networkAddress": "10.1.5.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.5.255",
            //     "createdBy": "dev",
            //     "port": 18659,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4302,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.8.254",
            //     "portName": "Vlan-interface18",
            //     "networkAddress": "10.1.8.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.8.255",
            //     "createdBy": "dev",
            //     "port": 18660,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4306,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.9.254",
            //     "portName": "Vlan-interface19",
            //     "networkAddress": "10.1.9.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.9.255",
            //     "createdBy": "dev",
            //     "port": 18661,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4312,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819939000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.12.254",
            //     "portName": "Vlan-interface112",
            //     "networkAddress": "10.1.12.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.12.255",
            //     "createdBy": "dev",
            //     "port": 18663,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819939000,
            //     "id": 4317,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.13.254",
            //     "portName": "Vlan-interface113",
            //     "networkAddress": "10.1.13.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.13.255",
            //     "createdBy": "dev",
            //     "port": 18664,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4321,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.16.254",
            //     "portName": "Vlan-interface116",
            //     "networkAddress": "10.1.16.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.16.255",
            //     "createdBy": "dev",
            //     "port": 18666,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4325,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.17.254",
            //     "portName": "Vlan-interface117",
            //     "networkAddress": "10.1.17.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.17.255",
            //     "createdBy": "dev",
            //     "port": 18667,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4329,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.20.254",
            //     "portName": "Vlan-interface120",
            //     "networkAddress": "10.1.20.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.20.255",
            //     "createdBy": "dev",
            //     "port": 18668,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4331,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.21.254",
            //     "portName": "Vlan-interface121",
            //     "networkAddress": "10.1.21.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.21.255",
            //     "createdBy": "dev",
            //     "port": 18669,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4335,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.22.254",
            //     "portName": "Vlan-interface122",
            //     "networkAddress": "10.1.22.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.22.255",
            //     "createdBy": "dev",
            //     "port": 18670,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4338,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.24.254",
            //     "portName": "Vlan-interface124",
            //     "networkAddress": "10.1.24.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.24.255",
            //     "createdBy": "dev",
            //     "port": 18671,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4343,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.25.254",
            //     "portName": "Vlan-interface125",
            //     "networkAddress": "10.1.25.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.25.255",
            //     "createdBy": "dev",
            //     "port": 18672,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4346,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.28.254",
            //     "portName": "Vlan-interface128",
            //     "networkAddress": "10.1.28.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.28.255",
            //     "createdBy": "dev",
            //     "port": 18673,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4349,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.29.254",
            //     "portName": "Vlan-interface129",
            //     "networkAddress": "10.1.29.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.29.255",
            //     "createdBy": "dev",
            //     "port": 18674,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4354,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819940000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.32.254",
            //     "portName": "Vlan-interface132",
            //     "networkAddress": "10.1.32.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.32.255",
            //     "createdBy": "dev",
            //     "port": 18675,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819940000,
            //     "id": 4357,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.33.254",
            //     "portName": "Vlan-interface133",
            //     "networkAddress": "10.1.33.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.33.255",
            //     "createdBy": "dev",
            //     "port": 18676,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4359,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.36.254",
            //     "portName": "Vlan-interface136",
            //     "networkAddress": "10.1.36.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.37.255",
            //     "createdBy": "dev",
            //     "port": 18677,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4362,
            //     "mask": "255.255.254.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.38.254",
            //     "portName": "Vlan-interface138",
            //     "networkAddress": "10.1.38.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.39.255",
            //     "createdBy": "dev",
            //     "port": 18678,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4364,
            //     "mask": "255.255.254.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.1.200.254",
            //     "portName": "Vlan-interface200",
            //     "networkAddress": "10.1.200.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.1.200.255",
            //     "createdBy": "dev",
            //     "port": 18679,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4366,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.20.254",
            //     "portName": "Vlan-interface320",
            //     "networkAddress": "10.3.20.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.20.255",
            //     "createdBy": "dev",
            //     "port": 18680,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4368,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.21.254",
            //     "portName": "Vlan-interface321",
            //     "networkAddress": "10.3.21.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.21.255",
            //     "createdBy": "dev",
            //     "port": 18681,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4371,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.24.254",
            //     "portName": "Vlan-interface324",
            //     "networkAddress": "10.3.24.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.24.255",
            //     "createdBy": "dev",
            //     "port": 18682,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4373,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819941000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.25.254",
            //     "portName": "Vlan-interface325",
            //     "networkAddress": "10.3.25.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.25.255",
            //     "createdBy": "dev",
            //     "port": 18683,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819941000,
            //     "id": 4375,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819942000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.28.254",
            //     "portName": "Vlan-interface328",
            //     "networkAddress": "10.3.28.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.28.255",
            //     "createdBy": "dev",
            //     "port": 18684,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819942000,
            //     "id": 4377,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819942000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.3.29.254",
            //     "portName": "Vlan-interface329",
            //     "networkAddress": "10.3.29.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.3.29.255",
            //     "createdBy": "dev",
            //     "port": 18685,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819942000,
            //     "id": 4380,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819942000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "10.6.100.254",
            //     "portName": "Vlan-interface100",
            //     "networkAddress": "10.6.100.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "10.6.100.255",
            //     "createdBy": "dev",
            //     "port": 18662,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819942000,
            //     "id": 4382,
            //     "mask": "255.255.255.0"
            //   },
            //   {
            //     "updatedTime": 1729819942000,
            //     "updatedBy": "dev",
            //     "metaClass": "IP",
            //     "ip": "192.168.5.60",
            //     "portName": "Vlan-interface1",
            //     "networkAddress": "192.168.0.0",
            //     "mac": "6c:e5:f7:69:44:01",
            //     "broadcastAddress": "192.168.7.255",
            //     "createdBy": "dev",
            //     "port": 18653,
            //     "metaTemplate": "component",
            //     "createdTime": 1729819942000,
            //     "id": 4385,
            //     "mask": "255.255.248.0"
            //   }
            // ]
            this.ipPageCopy = JSON.parse(JSON.stringify(this.ipPage))
            this.ipTableConfig.total = this.ipPage.length
          } else {
            this.ipPage = []
            this.ipPageCopy = []
            this.ipTableConfig.total = 0
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    ipTableSortChange() {
      if(!sort) {
        return
      }
      this.colName = sort.column
      this.orderRank = sort.order
      this.orderPage(this.physicalPageCopy, this.physicalOrderColName, this.physicalOrderRank)
    },
    orderPage(page, orderColName, orderRank) {
      if(page.length > 0) {
        page.sort((a, b) => {
          if(orderRank === 'desc') {
            if(Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + '').localeCompare(a[orderColName] + '')
            } else {
              return b[orderColName] - a[orderColName]
            }
          } else {
            if(Number.isNaN(Number(a[orderColName]))) {
              return (a[orderColName] + '').localeCompare(b[orderColName] + '')
            } else {
              return a[orderColName] - b[orderColName]
            }
          }
        })
      }
    },
    ipTableSizeChange(val) {
      this.ipTableConfig.pageSize = val;
      this.ipTableConfig.pageNum = 1;
    },
    ipTableCurrentChange(val) {
      this.ipTableConfig.pageNum = val
    }
  },
  watch: {
    current(val) {
      this.$nextTick(() => {
        let data = this.$refs.tree.getCurrentNode();
        let node = this.$refs.tree.getNode(data);
        if (node != null) {
          this.formName = this.__getMetaForm(node.data.name, "RESOURCE", "config");
          this.tableLoaded = false;
          formService.get(this.formName).then(res => {
            if (res.status == 200) {
              const actions = [{
                name: "discovery",
                label: "刷新",
                icon: "&#xe67b;",
                hide: true,
                act: this.rowAction,
                validate: this.validateDiscovery
              },
              {
                name: "edit",
                label: "编辑",
                icon: "edit",
                permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                act: this.rowAction
              },
              {
                name: "delete",
                label: "删除",
                icon: "delete",
                permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:del`,
                act: this.rowAction
              }]

              const ifHasChangeMeta = ['ipDevice', 'device', 'webcam', 'unknownCam'].includes(this.current.name);

              if(ifHasChangeMeta) {
                actions.splice(2, 0, {
                  name: "changeMeta",
                  label: "切换类型",
                  icon: "&#xe6bf;",
                  hide: true,
                  permission: ({ row }) => this.$ifLikeAdministrator() || `cmdb:resource:${row.metaClass}:edit`,
                  validate: (row, index) => {
                    return ["ipDevice", "unknownCam"].includes(row.metaClass);
                  },
                  act: this.rowAction
                })
              }
              let operation = {
                width: ifHasChangeMeta ? 123: 96,
                actions: actions
              };
              let tableConfig = this.__parseTableConfig(res.data.tableConfig, operation);
              tableConfig.columns.forEach(col => {
                if(col.name === 'workingState' || col.name === 'hostId') {
                  col.type = 'template'
                }
              })
              this.tableConfig = tableConfig;
              this.tableLoaded = true;
            }
          }).catch(err => {
            console.log(err);
          })
        }
      });
    },
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  }
};
