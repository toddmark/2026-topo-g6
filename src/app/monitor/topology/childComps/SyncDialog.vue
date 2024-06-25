<template>
  <div>
    <hite-dialog
      title="同步设置"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeSync"
    >
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="form"
        class="content-form"
      >
        <hite-collapse>
          <hite-collapse-item title="资源范围" name="2">
            <main class="content">
              <!-- <hite-form-item label="资源条件" prop="conditions" key="conditions"
                  v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-filter-panel v-model="form.conditions" :level-limit="3" :columns="properties"
                    :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                </hite-form-item> -->
              <hite-col :span="12">
                <hite-form-item
                  label="资源类型"
                  prop="resourceClass"
                  key="resourceClass"
                >
                  <el-popover
                    placement="bottom-start"
                    trigger="click"
                    :visible-arrow="false"
                  >
                    <meta-resource
                      ref="syncSetDialog"
                      :panelMode="true"
                      v-model="form.syncResourceClass"
                      :multiple="true"
                      checkedChildren
                    ></meta-resource>
                    <hite-svg-theme
                      class="resource-choice"
                      slot="reference"
                      :icon="{
                        dark: '#icon-tongbushezhi',
                        light: '#icon-tongbushezhi',
                      }"
                    />
                  </el-popover>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24">
                <hite-form-item label="IP范围">
                  <hite-ip-range
                    ref="syncIpNetwork"
                    v-model="form.syncIp"
                    :multiple="true"
                    :inputMaxWidth="222"
                    :modes="['subnet', 'range']"
                  ></hite-ip-range>
                </hite-form-item>
              </hite-col>
            </main>
          </hite-collapse-item>
        </hite-collapse>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSync">取消</hite-button>
        <hite-button @click="confirmSync">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import metaResource from "@/app/components/meta/resource/index.vue";
export default {
  name: "HportalSyncDialog",

  components: {
    metaResource,
  },

  props: {
    config: Object,
  },

  data() {
    return {
      visible: false,

      form: {
        syncResourceClass: null,
        syncIp: null,
      },
      rules: {
        protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
    };
  },
  watch: {
    config(newVal) {
      this.form = newVal;
    },
  },

  mounted() {},

  methods: {
    confirmSync() {
      this.$emit("updateTopoConfig", this.form);
      this.visible = false;
    },
    closeSync() {
      this.visible = false;
    },
  },
};
</script>

<style lang="scss" scoped>
.resource-choice {
  width: 24px;
  height: 24px;
  position: relative;
  top: 4px;
  cursor: pointer;
}
</style>
