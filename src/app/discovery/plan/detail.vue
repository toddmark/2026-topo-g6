<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goBack">返回</hite-button>
        <hite-button
          v-if="ifViewMode"
          permission="resource:discoveryPlan:edit"
          key="edit"
          @click="goEdit"
        >
          编辑
        </hite-button>
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          @click="save"
          :disabled="ifEditMode && !unsave"
        >
          保存
        </hite-button>
        <hite-button
          v-if="ifEditMode || ifViewMode"
          key="startDiscovery"
          permission="resource:discoveryPlan:start"
          @click="openAutoDiscoverDialog"
        >
          开始发现
        </hite-button>
        <hite-button
          v-if="ifEditMode || ifViewMode"
          key="add"
          permission="resource:discoveryPlan:add"
          @click="goAdd"
        >
          新增
        </hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="plan"
            label-width="150px"
            :rules="rules"
            :disabled="ifViewMode"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="发现名称" prop="label">
                      <hite-input
                        v-model="plan.label"
                        maxlength="50"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                    <hite-form-item label="发现模式">
                      <hite-radio-group
                        v-model="plan.mode"
                        :enum="'discovery_mode'"
                      />
                    </hite-form-item>
                    <hite-form-item label="入库方式">
                      <hite-radio-group
                        v-model="plan.importMode"
                        :enum="'discovery_import_mode'"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <div style="width: 300px; height: 100px">
                      <hite-lottie :options="radar" />
                    </div>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="发现范围" name="2">
              <main class="content">
                <hite-col :span="12">
                  <hite-form-item label="发现方式">
                    <hite-radio-group
                      v-model="plan.method"
                      :enum="'discovery_method'"
                      @change="handleMethodChange"
                    />
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item
                    v-if="plan.method == 'recursion'"
                    label="发现深度"
                  >
                    <el-input-number
                      v-model="plan.depthLimit"
                      :min="2"
                      :max="5"
                      controls-position="right"
                    />
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" :gutter="20">
                  <hite-form-item
                    label="生效IP网段"
                    prop="ipRanges"
                    key="ipRanges"
                    :required="ifMethodDirect && (ifAddMode || ifEditMode)"
                  >
                    <hite-ip-range
                      v-model="plan.ipRanges"
                      :multiple="true"
                      :disabled="ifViewMode"
                    ></hite-ip-range>
                  </hite-form-item>
                  <hite-form-item label="排除IP网段">
                    <hite-ip-range
                      v-model="plan.excludeIpRanges"
                      :multiple="true"
                      :disabled="ifViewMode"
                    ></hite-ip-range>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" style="display: flex">
                  <hite-form-item label="资源类型">
                    <hite-radio-group
                      v-model="meta"
                      :options="[
                        { value: 'all', label: '所有' },
                        { value: 'custom', label: '自定义' },
                      ]"
                    >
                    </hite-radio-group>
                  </hite-form-item>
                  <hite-form-item
                    v-if="ifMetaCustom"
                    label=""
                    label-width="0px"
                    prop="metaClasses"
                    style="width: calc(100% - 312px)"
                  >
                    <meta-resource
                      v-model="plan.metaClasses"
                      :multiple="true"
                    ></meta-resource>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" :gutter="20">
                  <hite-form-item label="排除类型">
                    <meta-resource
                      v-model="plan.excludeMetaClasses"
                      :multiple="true"
                    ></meta-resource>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="plan.importMode === 'auto' && plan.method === 'direct' && showTopoSelect">
                  <hite-form-item label="拓扑图">
                    <hite-reference :items="topologyListLabel" paramKey="id" paramLabel="label" :multiple="true"
                      @closeItem="deleteTopoItem" placeholder="请选择" v-if="!ifViewMode">
                      <div class="append-icon" @click="openTopoTreeDialog">
                        <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                      </div>
                    </hite-reference>
                    <el-input
                      placeholder="请选择"
                      readonly
                      :value="topologyListLabel? topologyListLabel.map(topo => topo.label).join(','): ''"
                      v-else
                    >
                    </el-input>
                  </hite-form-item>
                </hite-col>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
    <hite-dialog
      title="拓扑图"
      :visible.sync="topoTreeDialog"
      width="40%"
      @close="cancelVirtualNode"
    >
      <el-tree
        class="virtual-node-tree"
        ref="virtualNodeTree"
        :check-strictly="true"
        show-checkbox
        :data="topoTreeData"
        node-key="treeId"
        @check="virtualNodeTreeCheck"
        :default-checked-keys="virtualNodeDefaultCheckedKeys"
      >
        <div
          class="custom-tree-node"
          :data-treeId="data.id"
          slot-scope="{ data }"
        >
          <div class="node-icon">
            <svg v-if="!data.isLeaf" class="hite-iconfont">
              <use xlink:href="#icon-wenjianjia"></use>
            </svg>
            <svg v-if="data.isLeaf" class="hite-iconfont">
              <use xlink:href="#icon-tu"></use>
            </svg>
            <span>{{ data.label }}</span>
          </div>
        </div>
      </el-tree>
      <span slot="footer" class="dialog-footer">
        <hite-button type="plain" @click="cancelVirtualNode"
          >取消</hite-button
        >
        <hite-button @click="confirmTopoSelected"
          >确定</hite-button
        >
      </span>
    </hite-dialog>
    <auto-discover-dialog
      v-if="sampling.visible"
      :visible="sampling.visible"
      :id="this.id"
      @close="closeAutoDiscoverDialog"
    />
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
.virtual-node-tree {
  .custom-tree-node {
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin-right: 6px;
    &:hover {
      .node-operate {
        display: block;
      }
    }
  }
  .node-icon {
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hite-iconfont {
    width: 18px;
    height: 18px;
  }
}
</style>
