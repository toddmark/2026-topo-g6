<template>
  <el-tabs v-model="ac" :tab-position="tabPosition" :type="element.parameters.type == 'card' ? 'card' : element.parameters.type == 'border-card' ? 'border-card' : undefined" :class="['tabs-view', { 'header-center': !element.parameters.type || element.parameters.type == 'default' }]">
    <template v-for="(child, index) in element.children">
      <el-tab-pane :key="index" :name="child.name" v-if="child.hidden != true">
        <span class="label__customize" slot="label">
          {{ child.label }}<i class="iconfont tab-error-tip" title="有校验项不通过" v-if="tabsValidateResult[child.name] != null && tabsValidateResult[child.name] === false">&#xe681;</i>
        </span>
        <form-tab-view :ref="child.name" v-if="ac == child.name" v-model="shell.currentValue" :mode="mode" :element="child"
          :form="form" :temp="temp" :in-sight="true" :readonly="readonly" @finishInitData="$emit('finishInitData')" @dirty="setDirty">
        </form-tab-view>
        <form-tab-view :ref="child.name" v-else v-model="shell.currentValue" :mode="mode" :element="child" :form="form" :temp="temp"
          :in-sight="false" :readonly="readonly" @finishInitData="$emit('finishInitData')" @dirty="setDirty">
        </form-tab-view>
      </el-tab-pane>
    </template>
  </el-tabs>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import viewPad from "@/app/form/pad/view.vue";

export default {
  mixins: [mixins, viewMixins],
  components: { viewPad },
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
    },
    mode: {
      required: true,
    },
    form: {
      required: false,
    },
    temp: {
      required: false,
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
    hidden: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
  },
  data() {
    return {
      defaultExpand: "expand",
      shell: {
        currentValue: null,
      },
      ac: "tab_first",
      tabsValidateResult: {}
    };
  },
  created() {
    this.setCurrentValue(this.value);
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        this.$emit("change", val);
      }
    },
  },
  methods: {
    setCurrentValue(val) {
      this.shell.currentValue = val;
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    onBlur(event) {
      this.$emit("blur", event);
    },
    $validate() {
      return new Promise((resolve, reject) => {
        let left = this.element.children.length;
        let result = true;
        this.tabsValidateResult = {}
        for (let child of this.element.children) {
          // WTF 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
          if(child.hidden == true){
            left --;
          }else {
            let item = this.$refs[child.name][0];
            try {
              item.$validate().then((valid) => {
                this.$set(this.tabsValidateResult, child.name, valid)
                result = result && valid;
                left--;
                if (left == 0) {
                  resolve(result);
                }
              }).catch((err) => {
                this.$set(this.tabsValidateResult, child.name, false)
                reject(err);
              });

            }catch(err) {
              console.log('err:',err)
            }
          }
        }
        console.log('this.tabsValidateResult:', this.tabsValidateResult)
      });
    },
    $afterSave(id, options) {
      for (let child of this.element.children) {
        // WTF 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
        if(child.hidden != true) {
          let item = this.$refs[child.name][0];
          item.$afterSave(id, options);
        }
      }
    },
  },
  computed: {
    tabPosition() {
      if (this.element.parameters.position == 'left') {
        return "left"
      }
      return "top";
    }
  },
};
</script>
<style lang="scss" scoped>
::v-deep {
  .el-tabs__header {
    .el-tabs__item {
      height: 36px !important;
      line-height: 36px !important;

      .label__customize {
        display: inline-block;
        padding: 0 16px;
      }
    }
  }
}
.tab-error-tip {
  width: 32px;
  height: 32px;
  font-size: 12px;
  line-height: 36px;
  color: red;
  margin-left: 4px;
}
</style>
