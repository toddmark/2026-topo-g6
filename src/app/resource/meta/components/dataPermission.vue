<template>
  <div class="data-permission-container">
    <header v-if="!readonly" class="data-permission-header">
      <hite-button type="text" class="add-permission" @click="add"><span class="add-text">新增</span></hite-button>
    </header>
    <main class="data-permission-main" v-show="currentValue.length">
      <div v-for="(item, index) in currentValue" :key="`${item._id}`" class="data-permission-form-container">
        <hite-form :ref="item._id" class="data-permission-form" :model="item" :rules="rules">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="角色" prop="roleId" label-width="50px">
                <hite-reference :items="item" paramKey="roleId" paramLabel="roleLabel" @closeItem="deleteRole(item)"
                  placeholder="请输入">
                  <div class="append-icon" @click="showRoleDialog(item, item.index)">
                    <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                  </div>
                </hite-reference>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="操作权限" prop="permissionList" labal-width="120px">
                <hite-checkbox-group v-model="item.permissionList">
                  <hite-checkbox class="data-permission-checkbox" v-for="(option) in item.permissionOpts"
                    :label="option.value" :value="option.value" :key="option.value" :disabled="option.disabled"
                    @change="(value) => handlePermissionCheck({ item, option, value })">
                    {{ option.label }}
                  </hite-checkbox>
                </hite-checkbox-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="资源" prop="dataExpression" label-width="50px">
                <hite-filter-panel v-model="item.dataExpression" :columns="columns"
                  :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']" :level-limit="3"></hite-filter-panel>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
        <div class="permission-delete-form-btn">
          <hite-button size="mini" type="text" icon="&#xe691" @click="deleteForm(index, item)"></hite-button>
        </div>
      </div>
    </main>
    <hite-dialog destroy-on-close title="角色" :visible.sync="dialogRoleVisible" height="80%"
      @close="dialogRoleVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table v-if="dialogRoleVisible" ref="roleTable" v-model="tableConfigAll" :page="pageAll"
            @load="loadPageAll">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script>
import roleService from "@/api/systemSetting/role/roleService";
import { getPermissionOpts } from "../utils/constant";
import utils from "@/utils/utils";
const { uuid } = utils;

export default {
  name: "DataPermission",
  model: {
    prop: 'value',
    event: "change"
  },
  props: {
    value: {
      type: Array,
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      },
    },
    meta: {
      type: Object,
    },
  },
  data() {
    return {
      currentValue: null,
      rules: {
        roleId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      dialogRoleVisible: false,
      tableConfigAll: {
        selectMode: "single",
        refresh: {
          topics: "role_change"
        },
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pageAll: [],
      permissionOpts: [],
      columns: [],
      currentValueItem: null,
    };
  },
  watch: {
    "meta.name": {
      handler(name) {
        if (this.currentValue) {
          this.currentValue.forEach((item) => {
            item.permissionOpts = this.getPermissionOpts({ name, item });
          });
        }
      },
      immediate: true,
      // deep: true,
    },
    "meta.properties": {
      handler(properties) {
        this.columns = [];
        for (var key in properties) {
          this.columns.push({ label: properties[key].label, value: properties[key].name });
        }
      },
      immediate: true,
      // deep: true,
    },
    value: {
      handler(val) {
        if (!val) return;

        const currentValue = val;

        currentValue.forEach((item) => {
          item._id = "form-" + uuid();

          if (this.meta.name) {
            item.permissionOpts = this.getPermissionOpts({ name: this.meta.name, item });
          }
        });

        this.currentValue = currentValue;
      },
      immediate: true,
    },
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      },
      deep: true
    },
  },
  created() {
  },
  methods: {
    add() {
      this.currentValue.push({
        _id: "form-" + uuid(),
        roleId: "",
        permissionList: [],
        dataExpression: {},
      });
      this.$emit("add");
    },
    deleteForm(index) {
      this.currentValue.splice(index, 1);
      this.$emit("delete");
    },
    showRoleDialog(item, index) {
      this.currentValueItem = item;
      this.dialogRoleVisible = true;
    },
    deleteRole(item) {
      item.roleLabel = '';
      item.roleId = '';
    },
    loadPageAll(config) {
      let model = JSON.parse(JSON.stringify(config));
      const roleIds = this.currentValue.map(item => item.roleId).filter(roleId => roleId != null && roleId !== "");
      if (roleIds.length > 0) {
        model.filters = this.__andFilter(model.filters, {column: "id", comparison: "N_I", params: roleIds});
      }
      roleService.queryRole(model).then(res => {
        if (res.status == 200) {
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    chooseRoleAll() {
      const selectedRole = this.$refs.roleTable.getSelection();

      if (selectedRole == null) {
        this.deleteRole(this.currentValueItem);
      } else {
        this.$refs[this.currentValueItem._id][0].clearValidate();
        this.currentValueItem.roleLabel = selectedRole.label;
        this.currentValueItem.roleId = selectedRole.id;
      }

      this.dialogRoleVisible = false;
    },
    async validate() {
      let valid = true;

      Object.keys(this.$refs).forEach((ref) => {
        if (ref.startsWith("form-")) {
          this.$refs[ref][0]?.validate((itemValid) => {
            valid = valid && itemValid;
          });
        }
      });

      return valid;
    },
    handlePermissionCheck({ item, option, value }) {
      const { type } = option;

      // 点击查看
      if (type === "view") {
        const otherOptionValues = [];
        // 若check查看，则编辑和删除取消禁用；
        // 若取消check查看则编辑和删除禁用；且编辑和删除取消选中
        item.permissionOpts.forEach((opt) => {
          const { type } = opt;

          if (type !== "view") {
            opt.disabled = !value;
            otherOptionValues.push(opt.value);
          }
        });

        if (!value) {
          item.permissionList = [];
        }
      }
    },
    getPermissionOpts({ name, item }) {
      let permissionOpts = getPermissionOpts(name);
      
      const targetOption = permissionOpts.find((option) => {
        return option.type === "view";
      });

      if (!targetOption) {
        throw new Error("view option is null");
      }

      const ifCheckView = item.permissionList.includes(targetOption.value);

      permissionOpts = permissionOpts.map((option) => {
        if (option.type !== "view") {
          option.disabled = !ifCheckView;
        }

        return option;
      });

      return permissionOpts;
    },
  },
};
</script>

<style lang="scss">
.data-permission-container {
  background: transparent;
  border: 1px solid var(--static-table-wrapper-border-color);

  .data-permission-header {
    height: 36px;
    border-bottom: 0 none;
    padding: 0 12px;
    line-height: 34px;

    .add-permission {
      .add-text {
        font-size: 14px;
        height: 22px;
        color: #39ADFF;

        &:first-of-type {
          margin-right: 8px;
        }
      }
    }
  }

  .data-permission-main {

    .data-permission-form-container {
      border-top: 1px solid var(--static-table-wrapper-border-color);
      display: flex;

      .data-permission-form {
        flex: 1;
        padding-top: 16px;
        padding-bottom: 11px;

        .data-permission-checkbox {
          line-height: 32px;
          margin-right: 16px;
        }
      }

      .permission-delete-form-btn {
        border-left: 1px solid var(--static-table-wrapper-border-color);
        width: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
}
</style>