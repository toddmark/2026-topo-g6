<template>
  <div class="meta-oid-container">
    <hite-main-table ref="table" v-model="config" v-if="showTable" :page="data" @load="loadPage">
      <template #headers>
        <hite-button @click="openAdd()">新增</hite-button>
        <hite-button @click="batchDel">删除</hite-button>
      </template>
    </hite-main-table>
    <hite-dialog title="参数" :visible.sync="add.visible" width="30%" @close="closeAdd">
      <hite-form v-if="add.visible" :model="add.data" :rules="rules" label-position="right" label-width="120px" ref="add"
        class="dialog-form">
        <hite-form-item label="型号" prop="name">
          <hite-input v-model="add.data.name" placeholder="请输入"></hite-input>
        </hite-form-item>
        <hite-form-item label="配置类型" prop="metaClass">
          <resource-meta
            v-model="add.data.metaClass"
            :root="root"
            ref="metaClass"
          ></resource-meta>
        </hite-form-item>
        <!-- <hite-form-item label="sysObjectId" prop="sysObjectId">
          <hite-input v-model="add.data.sysObjectId" placeholder="请输入"></hite-input>
        </hite-form-item> -->
        <hite-form-item label="productOid" prop="productOid">
          <hite-input v-model="add.data.productOid" placeholder="请输入"></hite-input>
        </hite-form-item>
        <hite-form-item label="productId" prop="productId">
          <hite-input v-model="add.data.productId" placeholder="请输入"></hite-input>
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
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  components: {
    resourceMeta
  },
  computed: {
  },
  data() {
    return {
      root: '',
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
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "不能为空", trigger: "change" }],
        // sysObjectId: [{ required: true, message: "不能为空", trigger: "blur" }],
        // productOid: [{ required: true, message: "不能为空", trigger: "blur" }],
        productId: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      modelOptions: [],
      showTable: false
    };
  },
  created() {
    this.getTreeData().then(() => {
      this.config.columns = [
        { name: "name", label: "型号", width: 100 },
        { name: "metaClass", label: "配置类型", type: 'meta', sortable: false, search: false, width: 100 },
        // { name: "sysObjectId", label: "sysObjectId", sortable: false, search: false, width: 100 },
        { name: "productOid", label: "productOid", sortable: false, search: false, width: 100 },
        { name: "productId", label: "productId", sortable: false, search: false, width: 100 },
      ]
      this.showTable = true
    })
  },
  methods: {
    loadPage(config) {
      config.type = "productId";
      paramService.page(config).then(res => {
        if (res.status == 200) {
          const list = res.data.rows;
          this.data = []
          if(list && list.length > 0) {
            this.data = list.map(l => {
              const valueJSON = JSON.parse(l.value)
              return Object.assign({}, l, {
                metaClass: valueJSON.metaClass,
                // sysObjectId: valueJSON.sysObjectId,
                productOid: valueJSON.productOid,
                productId: valueJSON.productId,
              })
            })
          }
          this.config.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    openAdd() {
      this.add.visible = true;
      this.add.data = { type: "productId" };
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
          console.log('this.add.data:', this.add.data);
          if (this.add.data.id != null) {
            requestMethod = paramService.edit;
            type = "编辑"
          }
          const params = Object.assign({}, this.add.data, { value: JSON.stringify({
            metaClass: this.add.data.metaClass,
            // sysObjectId: this.add.data.sysObjectId,
            productOid: this.add.data.productOid,
            productId: this.add.data.productId,
          }) })
          requestMethod(params).then(res => {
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
      // const { name, metaClass, sysObjectId, productOid, productId, id } = row;
      const { name, metaClass, productOid, productId, id } = row;
      this.add.visible = true;
      this.add.data = {
        id,
        name,
        metaClass,
        // sysObjectId,
        productOid,
        productId,
        type: "productId",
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
