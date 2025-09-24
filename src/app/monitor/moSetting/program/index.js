import programService from "@/api/monitor/programService";
import toolsDialog from "./protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "./protocols/utils/config";
import { protocol2Name, isShowTestBtn } from "./utils/config";
import { isScriptHasVariable } from "./utils/index";

export default {
  name: 'program',
  components: {
    toolsDialog,
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_program"
        },
        columns: [{ name: "name", label: "程序标识", width: 100 },
        { name: "label", label: "程序名称", width: 120, type: "router", router: { name: "programDetail", params: "id" } },
        { name: "type", label: "语言", type: "enum", enum: "monitor_program_type", width: 100, widthFixed: true },
        { name: "description", label: "描述", width: 150, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },],
        operation: {
          width: 150,
          actions: [
            {
              name: "test", label: "测试", icon: "&#xe690", permission: "monitor:program:test", act: this.handleTest, validate: (row, index) => {
                return isShowTestBtn(row.type);
              }
            },
            { label: "编辑", icon: "&#xe692", permission: "monitor:program:edit", act: this.goEdit },
            {
              label: "删除", icon: "&#xe691", permission: "monitor:program:del", act: this.delProgram, validate: (row, index) => {
                return row.flag == "1";
              }
          }]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      act: getDefaultConfig(),
    }

  },
  methods: {
    loadPage(config) {
      programService.queryProgram(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goAdd() {
      this.$toPage({
        name: 'programAdd'
      });
    },
    batchDelProgram() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      selection = selection.filter(sel => sel.flag == "1")
      if(selection.length === 0) {
        this.$errorTip(`系统数据不可删除`);
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let temp = ""
        for(let o of selection){
          temp += o.id;
          temp +=','
        }
        temp =temp.slice(0,temp.length-1)
        programService.delProgram(temp).then(res => {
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
        name: 'programEdit',
        params: {
          id: row.id
        }
      })
    },
    delProgram(row) {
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
        programService.delProgram(row.id).then(res => {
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
    handleTest(row) {
      row = {...row};
      const name = protocol2Name[row.type];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp") {
        if (isScriptHasVariable({ script: row.script })) {
          return this.$errorTip("采集脚本含有变量，测试不可用。");
        }
        row.protocol = row.type;
        config.params.scriptContent = row.script;
        config.params.parameters.snmpVersion = "2c";
        config.props = {
          visitKeyItems: JSON.parse(JSON.stringify(row)),
        }
        config.visible = true;
        this.act = config;
      } else if (name === "ssh") {
        config.params.scriptContent = row.script;
        config.visible = true;
        this.act = config;
      } else if (name === "opcua") {
        config.params.scriptContent = row.script;
        config.visible = true;
        this.act = config;
      }
    },
  },
};
