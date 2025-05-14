import server from "@/api/server.js";
import credentialService from "@/api/monitor/credentialService";
import MessageBox from '@/components/packages/message-box/index.js';
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { getObject, getNumber, getArray } from "@/utils/index";
import { importExcel } from "./utils/request";
import { protocol2Name, isShowTestBtn } from "./utils/config";
import adaptList from './adaptList.vue';

export default {
  name: 'visitKey',
  components: {
    toolsDialog,
    adaptList,
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      monitor: server.getServer().monitor,
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_credential"
        },
        columns: [{ name: "name", label: "凭据标识", width: 150, type: "router", router: { name: "visitKeyDetail", params: "name" } },
        { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 120, widthFixed: true },
        { name: "resourceClass", label: "资源类型", type: "meta", containRoot: true, width: 150, widthFixed: true },
        { name: "conditions", label: "IP范围", type: "template", width: 250, sortable: false },
        { name: "description", label: "描述", width: 250, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, hideQuickFilter: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },],
        operation: {
          width: 146,
          actions: [
            {
              name: "test", label: "测试", icon: "&#xe690", permission: "resource:credential:test", act: this.handleTest, validate: (row, index) => {
                return isShowTestBtn(row.protocol);
              }
            },
            // { name: "download", label: "导出", icon: "&#xe654", act: this.download },
            { name: "adapt", label: "适配", icon: "&#xe68c", permission: "resource:credential:adapter", act: this.adapt },
            { label: "编辑", icon: "&#xe692", permission: "resource:credential:edit", act: this.goEdit },
            {
              label: "删除", icon: "&#xe691", permission: "resource:credential:del", act: this.delVisitKey, validate: (row, index) => {
                return row.flag == "1";
              }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      importConfig: {
        visible: false,
        text: "",
        name: "",
      },
      act: getDefaultConfig(),
      itemForm: {},
      importResourceLoading: false,
      exportResourceLoading: false,
      isImporting: false,
      currentPageConfig: {},
    }
  },
  methods: {
    loadPage(config) {
      this.currentPageConfig = JSON.parse(JSON.stringify(config));
      credentialService.page(config).then(res => {
        if (res.status == 200) {
          this.page = getArray(res.data.rows);
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goAdd() {
      this.$toPage({
        name: 'visitKeyAdd'
      });
    },
    batchDelVisitKey() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      selection = selection.filter(sel => sel.flag == "1")
      if (selection.length === 0) {
        this.$message({
          message: '没有自定义访问凭据，不能进行删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let temp = ""
        for (let o of selection) {
          temp += o.name;
          temp += ','
        }
        temp = temp.slice(0, temp.length - 1)
        credentialService.del(temp).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:',
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: 'visitKeyEdit',
        params: {
          name: row.name
        }
      })
    },
    delVisitKey(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        credentialService.del(row.name).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:',
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    download(row) {
      this.$download(this.$getServer().monitor, "/api/v1/monitor/credential/export/" + row.name);
    },
    adapt(item) {
      credentialService.get(item.name).then(res => {
        if (res.status === 200) {
          this.itemForm = res.data ? res.data : {}
          this.$refs.adaptListRef.toggleVisible()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    openImport() {
      this.importConfig.visible = true;
    },
    confirmImport(overwrite) {
      credentialService.importData(this.importConfig.name, this.importConfig.text, overwrite).then(res => {
        if (res.status == 200) {
          this.$success("导入成功");
          this.closeImport();
          this.$refs.table.reloadData();
        } else {
          // this.$message({
          //     message: "导入失败：" + res.message,
          //     type: "error"
          // });
          this.$errorTip("导入失败：" + res.message);
        }
      }).catch(err => {
        // this.$message.error("导入失败：" + err);
        this.$errorTip("导入失败：" + err);
      });
    },
    closeImport() {
      this.importConfig.name = "";
      this.importConfig.text = "";
      this.importConfig.visible = false;
    },
    importFileChanged(file) {
      var reader = new FileReader();
      reader.onload = (file) => {
        try {
          let text = file.currentTarget.result;
          let data = JSON.parse(text);
          this.importConfig.name = data.name;
          this.importConfig.text = text;
        } catch (error) {
          this.$message.error("文件解析失败" + error);
          this.$refs.upload.clearFiles();
        }

      };
      reader.readAsText(file.raw, 'UTF-8');
    },
    handleTest(row) {
      const name = protocol2Name[row.protocol];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp_conn") {
        config.params.oid = "1.3.6.1.2.1.1.2.0";
        config.params.handlerType = 1;
        config.params.port = 161;
        config.props = {
          visitKeyItems: JSON.parse(JSON.stringify(row)),
        }
        config.visible = true;
        this.act = config;
      } else if (name === "ssh") {
        const { username: userName, password, enablePassword, port, protocol } = row.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.enablePassword = enablePassword;
        config.params.port = port;
        config.params.protocol = protocol;

        config.visible = true;
        this.act = config;
      } else if (name === "winrm" || name==="ipmi") {
        const { username: userName, password, port } = row.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "wmic") {
        const { username: userName, password } = row.parameters;
        config.params.userName = userName;
        config.params.password = password;

        config.visible = true;
        this.act = config;
      } else if (name === "onvif") {
        const { username, password } = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.credential = row.name;

        config.props.showVideo = false;
        config.props.showExcuteResult = true;
        config.props.showCredential = false;

        config.visible = true;
        this.act = config;
      } else if (name === "opcua") {
        const {username, password, port, protocol,opcuaAuthType,opcuaSecurityPolicy,opcuaMessageSecurityMode} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.protocol = protocol;
        config.params.opcuaAuthType = opcuaAuthType;
        config.params.opcuaSecurityPolicy = opcuaSecurityPolicy;
        config.params.opcuaMessageSecurityMode = opcuaMessageSecurityMode;

        config.visible = true;
        this.act = config;
      } else if (name === "telnet") {
        const {username, password, enablePassword, port} = row.parameters;
        config.params.userName = username;
        config.params.password = password;
        config.params.enablePassword = enablePassword;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "mongodb") {
        const {username: username, password, port} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "http") {
        const {username: username, password, port, resource} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.resource = resource;

        config.visible = true;
        this.act = config;
      } else if (name === "jedis") {
        const {username: username, password, port} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "jmx") {
        const {username: username, password, port} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "mqtt") {
        const {username: username, password, port} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "jdbc") {
        const {username: username, password, port, resource} = row.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.resource = resource;

        config.visible = true;
        this.act = config;
      }
    },
    exportResource() {
      this.exportResourceLoading = true;

      const config = {
        ...this.currentPageConfig,
        pageNum: 1,
        pageSize: 100000,
      };

      credentialService.download(config).finally(() => {
        this.exportResourceLoading = false;
      });
    },
    $importResult(msgs) {
      const h = this.$createElement;
      MessageBox({
        title: "导入结果",
        message: h("p", { class: "message-section" }, [
          h("i", {
            class: "iconfont",
            style: "color: #147BF4; font-size: 24px;",
            domProps: { innerHTML: "&#xe696;" },
          }),
          h(
            "div",
            {
              style:
                "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px; flex: 1; padding: 20px 0; max-height: 500px; overflow: auto;",
            },
            msgs.map((msg) => {
              return h("div", {}, msg);
            })
          ),
        ]),
        dangerouslyUseHTMLString: true,
        customClass: "hite-error-box",
        dialogClass: "import-result-dialog_visitKey",
        showCancelButton: false,
        confirmButtonText: "确定",
        width: "550px",
        top: "16vh",
      }).catch((res) => {
        console.info("msg cancel", res);
      });
    },
    handleBeforeUpload(file) {
      (async () => {
        this.isImporting = true;
        const { result, message, res } = await importExcel({ file });
        this.isImporting = false;

        if (result) {
          const data = getObject(res.data);
          const errorMsg = getObject(data.errorMsg);
          const total = getNumber(data.total);
          const success = getNumber(data.success);

          if (total === success) {
            this.$success("导入成功");
          } else {
            const errList = Object.keys(errorMsg).reduce((errList, key) => {
              const message = errorMsg[key];
              errList.push(`第${key}行导入失败，失败原因：${message}；`);

              return errList;
            }, []);
            this.$importResult(errList);
          }
        } else {
          this.$errorTip(message);
        }
      })();

      return false;
    },
    displayConditions({ row }) {
      const conditions = getArray(row.conditions);
      return conditions.join("，");
    },
  },
};
