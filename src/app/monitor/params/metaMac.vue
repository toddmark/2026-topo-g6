<template>
  <div class="meta-oid-container">
    <hite-main-table ref="table" v-model="config" v-if="showTable" :page="data" @load="loadPage">
      <template #headers>
        <hite-button @click="openAdd()">新增</hite-button>
        <hite-button @click="batchDel">删除</hite-button>
      </template>
    </hite-main-table>
    <hite-dialog title="参数" :visible.sync="add.visible" width="550px" @close="closeAdd">
      <hite-form v-if="add.visible" :model="add.data" :rules="rules" label-position="right" label-width="120px" ref="add"
        class="dialog-form">
        <hite-form-item label="mac" prop="name">
          <hite-input v-model="add.data.name" placeholder="请输入"></hite-input>
        </hite-form-item>
        <hite-form-item label="厂商" prop="value">
          <hite-select
            v-model="add.data.value"
            enum="meta_2_manufacturer"
            @change-option="changeManuf"
          />
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAdd">取消</hite-button>
        <hite-button @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import paramService from "@/api/monitor/paramService.js";
import modelService from "@/api/monitor/modelService.js";
import { tryParse } from "@/utils/index";
import { formatMacData } from "./utils/index";

export default {
  components: {
  },
  computed: {
  },
  data() {
    const validateMac = (rule, value, callback) => {
      if(value === null || value === '') {
        callback(new Error('请输入mac'));
      } else {
        // 注意此处的mac是mac前半部分，所以正则和正常的长度不一样
        var numReg = /^([0-9A-Fa-f]{2}[:-]){2}([0-9A-Fa-f]{2})$/
        var numRe = new RegExp(numReg)
        if (!numRe.test(value)) {
          callback(new Error('请输入正确的mac识别!'));
        }
      }
      callback();
    };
    return {
      config: {
        columns: [],
        operation: {
          actions: [
            { name: "edit", label: "编辑", icon: "edit", act: this.editRow },
            { name: "delete", label: "删除", icon: "delete", act: this.deleteRow },
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      data: [],
      add: {
        data: {},
        visible: false
      },
      rules: {
        name: [{ required: true, validator: validateMac, trigger: "blur" }],
        value: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      modelOptions: [],
      selectedManufacturerOption: null,
      showTable: false
    };
  },
  created() {
    this.getTreeData().then(() => {
      this.config.columns = [
        { name: "name", label: "mac", width: 150, widthFixed: true },
        { name: "_manufacturerCn", label: "中文厂商", width: 200 },
        { name: "_manufacturerEn", label: "英文厂商", width: 200 },
      ]
      this.showTable = true
    })
  },
  methods: {
    loadPage(config) {
      config.type = "mac";
      paramService.page(config).then(res => {
        if (res.status == 200) {
          this.data = formatMacData(res.data.rows);
          this.config.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    changeManuf(option) {
      this.selectedManufacturerOption = option;
    },
    openAdd() {
      this.add.visible = true;
      this.add.data = { type: "mac" };
    },
    closeAdd() {
      this.add.visible = false;
      this.add.data = {};
    },
    confirmAdd() {
      this.$refs.add.validate((valid) => {
        if (valid) {
          let requestMethod = paramService.create;
          let type = "新增";

          if (this.add.data.id != null) {
            requestMethod = paramService.edit;
            type = "编辑"
          }

          const { label: manufacturerInCn, value: manufacturerInEn } =
            this.selectedManufacturerOption;
          this.add.data.value = { manufacturerInCn, manufacturerInEn };

          requestMethod(this.add.data).then(res => {
            if (res.status == 200) {
              this.$success(`${type}成功`);
              this.$refs.table.reloadData();
              this.closeAdd();
            } else {
              this.$error(`${type}失败`, res);
            }
          }).catch(err => {
            this.$error(`${type}失败`, err);
            console.log(err);
          })
        } else {
          return false;
        }
      });
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条数据，再批量删除',
          type: 'warning'
        });
        return
      }

      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const multipleSelection = selection.map(item => item.id);

        paramService.deletes(multipleSelection.join(',')).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(err => {
          this.$errorTip("删除失败:" + err);
          console.log(err);
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    deleteRow(row, index) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        paramService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(err => {
          this.$errorTip("删除失败:" + err);
          console.log(err);
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    editRow(row) {
      let { name, value, id } = row;
      value = tryParse(value);
      this.add.visible = true;
      this.add.data = {
        id,
        name,
        value: value.manufacturerInEn,
        type: "mac",
      };
    },
    getTreeData() {
      this.modelOptions = []
      return modelService.queryMetaClasses().then(res => {
        if (res.status == 200) {
          const models = res.data || [];
          this.modelOptions = models.map(model => ({
            value: model.name,
            label: model.manufacturer? model.manufacturer: model.name
          }))
        }
      });
    },
  },
  watch: {
  }
};
</script>
<style lang="scss">
  .meta-oid-container {
    height: 100%;
  }
</style>
