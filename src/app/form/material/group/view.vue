<template>
  <el-collapse v-model="expandName" accordion>
    <div>
      <el-row>
        <el-col :span="24" :offset="0">
          <el-card class="box-card" shadow="naver">
            <el-collapse-item :title="field.properties.title" :key="field.name" :name="field.name">
              <div>
                <el-col v-for="(child,index) in field.children" :key="index" :span="child.width">
                  <view-pad v-if="child.type=='group' || child.type=='tab'" v-show="itemShow(child)" :ref="child.name"
                    :mode="mode" :inSight="inSight" :data-id="dataId" :data-class="dataClass" :field="child"
                    :label="child.label" :formData="formData" :scripts="getScripts(child.name)" :fields="fields"
                    :script-tree="scriptTree" :depth="depth" :readonly="itemReadonly(child)" :acl="acl"
                    :isWorkflow="isWorkflow" :orphanage.sync="orphanageL" @change="onChange" @delete="onDelete"
                    @action="customAction">
                  </view-pad>
                  <view-pad v-else-if="child.bindName != null && child.bindName != ''"
                    v-model="formData[child.bindName]" :property-name="child.bindName" v-show="itemShow(child)"
                    :ref="child.name" :mode="mode" :inSight="inSight" :data-id="dataId" :data-class="dataClass"
                    :field="child" :label="child.label" :formData="formData" :scripts="getScripts(child.name)"
                    :fields="fields" :script-tree="scriptTree" :depth="depth" :readonly="itemReadonly(child)" :acl="acl"
                    :isWorkflow="isWorkflow" :orphanage.sync="orphanageL" @change="onChange" @delete="onDelete"
                    @action="customAction">
                  </view-pad>
                  <view-pad v-else v-model="orphanageL[child.name]" v-show="itemShow(child)" :ref="child.name"
                    :mode="mode" :inSight="inSight" :data-id="dataId" :data-class="dataClass" :field="child"
                    :label="child.label" :formData="formData" :scripts="getScripts(child.name)" :fields="fields"
                    :script-tree="scriptTree" :depth="depth" :readonly="itemReadonly(child)" :acl="acl"
                    :isWorkflow="isWorkflow" :orphanage.sync="orphanageL" @change="onChange" @delete="onDelete"
                    @action="customAction">
                  </view-pad>
                </el-col>
              </div>
            </el-collapse-item>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </el-collapse>
</template>

<script>
import viewPad from "@/app/form/pad/view.vue";
import mixins from "../mixins.js";

export default {
  mixins: [mixins],
  components: {
    viewPad,
  },
  props: {
    formData: {
      default: function () {
        return {};
      },
    },
    field: {
      required: true,
      type: Object,
    },
    scriptTree: {
      required: false,
      type: Object,
    },
    inSight: {
      type: Boolean,
      required: false,
      default: function () {
        return true;
      },
    },
    acl: {
      required: false,
    },
    isWorkflow: {
      required: false,
    },
    mode: {
      required: false,
    },
    fields: {},
    readonly: {},
    dataId: {
      required: false,
    },
    dataClass: {
      required: false,
    },
    depth: {
      type: Number,
      default() {
        return 1;
      },
    },
    orphanage: {
      required: false,
    },
  },
  data() {
    return {
      expandName: "",
      orphanageL: this.orphanage,
    };
  },
  created() {
    if (this.field.properties.expand == "expand") {
      this.expandName = this.field.name;
    }
  },
  watch: {
    orphanage: {
      handler(val) {
        this.orphanageL = val;
      },
      deep: true,
    },
    orphanageL: {
      handler(val) {
        this.$emit("update:orphanage", val);
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    onChange(val, info) {},
    onDelete() {},
    onChoose(evt) {
      let selectIndex = evt.oldIndex;
      let item = this.field.children[selectIndex];
      this.$emit("selectItem", item);
    },
    customAction(action, info) {
      this.$emit("action", action, info);
    },
    getScripts(name) {
      if (this.scriptTree != null) {
        let result = this.scriptTree[name];
        if (result != null) {
          return result;
        } else {
          return {};
        }
      }
      return {};
    },
    itemReadonly(field) {
      if (this.field.readonly) {
        return true;
      }

      if (this.mode.type == "view") {
        return true;
      } else if (
        this.mode.type != "add" &&
        field.bindName != null &&
        field.bindName != "" &&
        this.isWorkflow
      ) {
        if (this.acl.write == null) {
          return false;
        } else {
          let result = this.acl.write[field.bindName];
          return result != true;
        }
      } else {
        return false;
      }
    },
    itemShow(field) {
      if (field.hidden) {
        return false;
      }
      if(field.bind == true && field.bindName != null && field.bindName != ""){
        if(this.formData == null){
          return this.formData.hasOwnProperty(field.bindName);
        }
      }
      return true;
    },
    validate() {
      return new Promise((resolve, reject) => {
        let left = this.field.children.length;
        let result = true;
        for (let child of this.field.children) {
          // WTF
          // 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
          let item = this.$refs[child.name][0];
          if (item != null && item.validate != null) {
            item
              .validate()
              .then((valid) => {
                result = result && valid;
                left--;
                if (left == 0) {
                  resolve(result);
                }
              })
              .catch((err) => {
                console.log(err);
                reject(err);
              });
          }
        }
      });
    },
  },
  computed: {},
};
</script>
