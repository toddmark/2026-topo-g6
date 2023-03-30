<template>
  <el-collapse v-model="expandName" accordion>
    <div>
      <el-row>
        <el-col :span="24" :offset="0">
          <el-card class="box-card" shadow="naver">
            <el-collapse-item :title="field.properties.title" :key="field.name" :name="field.name">
              <div>
                <el-col v-for="(child,index) in field.children" :key="index" :span="child.width">
                  <view-pad
                    v-model="formData[child.bindName]" :property-name="child.bindName" v-show="itemShow(child)"
                    :ref="child.name" :mode="mode" :data-id="dataId"
                    :field="child" :label="child.label" :formData="formData" :scripts="getScripts(child.name)"
                    :fields="fields" :script-tree="scriptTree" :depth="depth" :readonly="itemReadonly(child)"
                    @change="onChange" @delete="onDelete"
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
  },
  data() {
    return {
      expandName: "",
    };
  },
  created() {
    if (this.field.properties.expand == "expand") {
      this.expandName = this.field.name;
    }
  },
  watch: {
  },
  methods: {
    onChange(val, info) {},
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
