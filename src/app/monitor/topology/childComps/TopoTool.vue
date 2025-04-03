<template>
  <div class="header-tools">
    <div
      id="topo-header-tools-panel"
      class="tools-panel"
      :class="showAddList && 'active'"
      :data-isedit="isEdit.toString()"
    >
      <el-tooltip
        key="preview"
        v-if="isEdit && graph"
        content="退出编辑"
        v-permission="handlePermission()"
        placement="bottom"
      >
        <span @click="clickToolItem('preview')" class="tools-item">
          <hite-svg-theme icon="#icon-tuichubianji" />
        </span>
      </el-tooltip>
      <el-tooltip
        key="save"
        v-if="isEdit && graph"
        v-permission="handlePermission()"
        content="保存"
        placement="bottom"
      >
        <span
          @click="clickToolItem('save')"
          class="tools-item"
          :class="isSaving ? 'not-allow' : ''"
        >
          <hite-svg-theme icon="#icon-baocun" />
        </span>
      </el-tooltip>
      <el-tooltip
        key="edit"
        v-if="!isEdit && graph"
        v-permission="handlePermission()"
        content="编辑"
        placement="bottom"
      >
        <span @click="clickToolItem('edit')" class="tools-item">
          <hite-svg-theme icon="#icon-bianji" />
        </span>
      </el-tooltip>

      <div v-if="graph" v-permission="handlePermission()">
        <el-divider class="tools-divider" direction="vertical"></el-divider>
      </div>

      <!-- 整图放大 -->
      <el-tooltip key="zoomOut" content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </el-tooltip>
      <!-- 整图缩小 -->
      <el-tooltip key="zoomIn" content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </el-tooltip>
      <!-- 自适应 -->
      <el-tooltip key="adjust" content="自适应" placement="bottom">
        <span @click="clickToolItem('adjust')" class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </el-tooltip>
      <!-- 还原 -->
      <el-tooltip key="restore" content="实际大小" placement="bottom">
        <span @click="clickToolItem('restore')" class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </el-tooltip>
      <!-- 全屏 -->
      <el-tooltip key="fullscreen" content="全屏" placement="bottom">
        <span @click="clickToolItem('fullscreen')" class="tools-item">
          <hite-svg-theme :icon="'#icon-quanping-1'" />
        </span>
      </el-tooltip>

      <!-- 鹰眼 -->
      <el-tooltip key="eagleEye" content="鹰眼" placement="bottom">
        <span
          v-if="toolConfig.eagleEye"
          @click="clickToolItem('eagleEye')"
          class="tools-item"
        >
          <hite-svg-theme icon="#icon-yingyan-kai" />
        </span>
        <span v-else @click="clickToolItem('eagleEye')" class="tools-item">
          <hite-svg-theme icon="#icon-yingyan-guan" />
        </span>
      </el-tooltip>

      <!-- 快照 -->
      <el-tooltip key="snapshot" content="快照" placement="bottom">
        <span @click="clickToolItem('snapshot')" class="tools-item">
          <hite-svg-theme :icon="'#icon-kuaizhao'" />
        </span>
      </el-tooltip>

      <el-divider
        v-if="isEdit"
        class="tools-divider"
        direction="vertical"
      ></el-divider>

      <!-- 对齐方式 -->
      <el-tooltip key="alignType" content="布局方式" placement="bottom">
        <span class="tools-item">
          <el-popover
            placement="bottom-start"
            trigger="click"
            @show="checkNodeSelected"
          >
            <div class="topo-tools-align-type-style float-left">
              <p
                @click="changeAlignType(item)"
                v-for="item in alignOptions"
                :key="item.value"
              >
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />

            <div class="topo-tools-align-type-style float-left">
              <p
                @click="changeLayoutType(item)"
                v-for="item in layoutOptions"
                :key="item.value"
                :class="[
                  'layout-item',
                  {
                    'layout-item-disabled':
                      item.value === 'dagre' && disabledDagreLayout,
                  },
                ]"
              >
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
          </el-popover>
        </span>
      </el-tooltip>

      <!-- 全局配置 -->
      <el-tooltip key="global-config" content="全局配置" placement="bottom">
        <span class="tools-item" @click="clickToolItem('globalConfig')">
          <hite-svg-theme :icon="'#icon-quanjushezhi'" />
        </span>
      </el-tooltip>

      <template v-if="isEdit">
        <!-- 背景设置 -->
        <el-tooltip key="bgSet" content="背景设置" placement="bottom">
          <span @click="clickToolItem('bgSet')" class="tools-item">
            <hite-svg-theme :icon="'#icon-beijingshezhi'" />
          </span>
        </el-tooltip>
        <!-- 设置大小 -->
        <el-tooltip
          key="sizeSet"
          content="尺寸设置"
          placement="bottom"
          v-if="false"
        >
          <span @click="clickToolItem('sizeSet')" class="tools-item">
            <hite-svg-theme :icon="'#icon-beijingshezhi'" />
          </span>
        </el-tooltip>
      </template>

      <!-- 拓扑告警 -->
      <el-tooltip key="topoAlarm" content="拓扑告警" placement="bottom">
        <span
          v-if="toolConfig.topoAlarm"
          @click="clickToolItem('topoAlarm')"
          class="tools-item"
        >
          <hite-svg-theme icon="#icon-gaojingliebiaokaiqizhuangtai" />
        </span>
        <span v-else @click="clickToolItem('topoAlarm')" class="tools-item">
          <hite-svg-theme icon="#icon-gaojingliebiaoguanbizhuangtai" />
        </span>
      </el-tooltip>

      <template
        v-if="isEdit && !this.$$hiteConfig.topo.config.topoAlarm.allAlarm"
      >
        <!-- 拓扑告警设置 -->
        <el-tooltip
          key="topoAlarmConfig"
          content="拓扑告警设置"
          placement="bottom"
        >
          <span @click="clickToolItem('topoAlarmConfig')" class="tools-item">
            <hite-svg-theme :icon="'#icon-gaojingliebiaopeizhi'" />
          </span>
        </el-tooltip>
      </template>

      <!-- 卡片风格 -->
      <el-tooltip
        v-if="false && showNodeStyle"
        key="nodeStyleCard"
        content="图元风格"
        placement="bottom"
      >
        <span class="tools-item">
          <el-popover
            placement="bottom-start"
            trigger="click"
            :visible-arrow="false"
          >
            <div class="topo-tools-align-type-style">
              <p
                class="node-style"
                :class="toolConfig.nodeStyle === 'card' && 'active'"
                @click="clickToolItem('nodeStyleCard')"
              >
                <!-- <hite-svg-theme
                    class="icon"
                    :icon="'#icon-tuyuanfengge-kapian'"
                  /> -->

                <span class="icon">
                  <svg-icon :icon-class="`topo-node-card-${$$theme}`" />
                </span>
                <span class="label">有边框</span>
              </p>
              <p
                class="node-style"
                :class="toolConfig.nodeStyle === 'normal' && 'active'"
                @click="clickToolItem('nodeStyleNormal')"
              >
                <!-- <hite-svg-theme
                    class="icon"
                    :icon="'#icon-tuyuanfengge-jingdian'"
                  /> -->

                <span class="icon">
                  <svg-icon :icon-class="`topo-node-normal-${$$theme}`" />
                </span>
                <span class="label">无边框</span>
              </p>
            </div>
            <hite-svg-theme
              slot="reference"
              :icon="
                toolConfig.nodeStyle === 'normal'
                  ? '#icon-tuyuanfengge-jingdian'
                  : '#icon-tuyuanfengge-kapian'
              "
            />
          </el-popover>
        </span>
      </el-tooltip>

      <template v-if="isEdit">
        <!-- 告警设置 -->
        <el-tooltip key="alarmLevel" content="告警设置" placement="bottom">
          <span class="tools-item">
            <el-popover
              placement="bottom-start"
              trigger="click"
              @show="rePaintSlider"
            >
              <div class="topo-tools-align-type-style">
                <span> 告警效果： </span>
                <hite-radio-group
                  v-model="alarmLevelRadio"
                  @change="alarmLevelChange"
                >
                  <hite-radio :label="0">气泡</hite-radio>
                  <hite-radio :label="1">动画闪烁</hite-radio>
                </hite-radio-group>
                <el-slider
                  ref="alarmLevelSlider"
                  class="alarmLevelStyle"
                  v-show="alarmLevelRadio !== 0"
                  :format-tooltip="formatTooltip"
                  v-model="alarmLevelSlider"
                  :step="1"
                  :min="1"
                  :max="Object.keys(__getTopoAlarmLevel()).length"
                  @input="alarmLevelChange"
                  :show-tooltip="showAlarmSliderTip"
                >
                </el-slider>
              </div>
              <hite-svg-theme
                v-if="alarmLevelRadio === 1"
                slot="reference"
                :icon="'#icon-gaojingxiaoguo'"
              />
              <hite-svg-theme
                v-else
                slot="reference"
                :icon="'#icon-gaojingxiaoguo-qipao'"
              />
            </el-popover>
          </span>
        </el-tooltip>

        <el-divider
          v-if="isEdit"
          class="tools-divider"
          direction="vertical"
        ></el-divider>
      </template>

      <!-- 排列方式 -->
      <el-tooltip
        v-if="false"
        key="layoutType"
        content="排列方式"
        placement="bottom"
      >
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style">
              <p @click="changeLayoutType(item)" v-for="item in layoutOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-a-ziyuan2'" />
          </el-popover>
        </span>
      </el-tooltip>

      <!-- 添加资源 -->
      <template v-if="isEdit">
        <el-tooltip
          v-if="$$hiteConfig.topo.config.toolbar.showAddResource && !isSubnet"
          key="addResource"
          content="添加资源"
          placement="bottom"
        >
          <span class="tools-item">
            <el-popover
              placement="bottom-start"
              trigger="click"
              :visible-arrow="false"
            >
              <div class="topo-tools-align-type-style">
                <meta-resource
                  :panelMode="true"
                  v-model="addResource"
                  checkedChildren
                  :disabledAbstraction="true"
                  @change="showAddResource"
                  ignore="Link,Subnet"
                ></meta-resource>
              </div>
              <hite-svg-theme icon="#icon-xinzengshebei" slot="reference" />
            </el-popover>
          </span>
        </el-tooltip>

        <el-tooltip
          v-if="!isSubnet"
          key="addPhyNode"
          content="点击添加物理图元"
          placement="bottom"
        >
          <span @click="clickToolItem('addPhyNode')" class="tools-item">
            <hite-svg-theme icon="#icon-tianjiajiedian" />
          </span>
        </el-tooltip>

        <el-tooltip
          key="virtualNode"
          content="拖拽添加示意图元"
          placement="bottom"
        >
          <span
            class="tools-item"
            @dragstart="dragStartElement('virtualNode')"
            @dragend="dragEndElement"
            draggable="true"
          >
            <hite-svg-theme icon="#icon-tianjiashiyituyuan" />
          </span>
        </el-tooltip>

        <el-tooltip key="combo" content="拖拽添加组" placement="bottom">
          <span
            @dragstart="dragStartElement('combo')"
            @dragend="dragEndElement"
            class="tools-item"
            draggable="true"
          >
            <hite-svg-theme :icon="'#icon-zu'" />
          </span>
        </el-tooltip>
        <!-- 画线 -->
        <el-tooltip key="addEdge" content="添加链路" placement="bottom">
          <span
            @click="clickToolItem('addEdge')"
            class="tools-item"
            :class="activeType === 'addEdge' && 'active'"
          >
            <hite-svg-theme icon="#icon-huaxian" />
          </span>
        </el-tooltip>

        <!-- 删除 -->
        <el-tooltip key="delete" content="删除" placement="bottom">
          <span @click="clickToolItem('delete')" class="tools-item">
            <hite-svg-theme :icon="'#icon-shanchu'" />
          </span>
        </el-tooltip>

        <!-- 清空已删除 -->
        <el-tooltip
          v-if="hasDeletedNodes"
          key="cleanDelete"
          content="清空已删除"
          placement="bottom"
        >
          <span @click="clickToolItem('cleanDelete')" class="tools-item">
            <hite-svg-theme :icon="'#icon-qingkongyishanchu'" />
          </span>
        </el-tooltip>

        <!-- <el-tooltip content="同步" placement="bottom" v-show="diffs > 0">
          <el-badge
            :value="diffs"
            :max="99"
            class="custom-badge"
            style="margin-right: 12px"
          >
            <span @click="clickToolItem('sync')" class="tools-item">
              <hite-svg-theme
                :icon="{
                  dark: '#icon-tongbu-1',
                  light: '#icon-tongbu-2',
                }"
              />
            </span>
          </el-badge>
        </el-tooltip> -->

        <!-- <el-divider class="tools-divider" direction="vertical"></el-divider> -->
      </template>

      <!-- 图元下标 -->
      <!-- <el-tooltip key="node-label" content="图元下标" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style">
              <hite-checkbox-group
                v-model="nodeLabelType"
                @change="changeNodeLabelType"
              >
                <p v-for="item in nodeLabelOptions">
                  <hite-checkbox class="topo-tool-check" :label="item.value">{{
                    item.label
                  }}</hite-checkbox>
                </p>
              </hite-checkbox-group>
            </div>

            <hite-svg-theme slot="reference" :icon="'#icon-tuyuanxiabiao'" />
          </el-popover>
        </span>
      </el-tooltip> -->

      <!-- 链路下标 -->
      <!-- <el-tooltip key="link-label" content="链路下标" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style">
              <hite-checkbox-group
                v-model="linkLabelType"
                @change="changeLinkLabelType"
              >
                <p v-for="item in linkLabelOptions">
                  <hite-checkbox class="topo-tool-check" :label="item.value">{{
                    item.label
                  }}</hite-checkbox>
                </p>
              </hite-checkbox-group>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-lianluxiabiao'" />
          </el-popover>
        </span>
      </el-tooltip> -->

      <template v-if="isEdit && graph && !isSubnet">
        <!-- 同步设置 thales版本 -->
        <template v-if="$$hiteConfig.topo.config.toolbar.syncDialog">
          <el-tooltip
            v-permission="handlePermission()"
            key="syncDialog"
            content="同步设置"
            placement="bottom"
          >
            <span @click="clickToolItem('syncDialog')" class="tools-item">
              <hite-svg-theme
                slot="reference"
                :icon="{
                  dark: '#icon-tongbushezhi',
                  light: '#icon-tongbushezhi',
                }"
              />
            </span>
          </el-tooltip>
        </template>
        <template v-else>
          <!-- 同步设置 hite版本 -->
          <el-tooltip key="syncSet" content="同步设置" placement="bottom">
            <span @click="clickToolItem('syncSet')" class="tools-item">
              <el-popover
                placement="bottom-start"
                trigger="click"
                :visible-arrow="false"
              >
                <div class="topo-tools-align-type-style">
                  <meta-resource
                    ref="syncSetDialog"
                    :panelMode="true"
                    v-model="toolConfig.syncResourceClass"
                    :multiple="true"
                    checkedChildren
                  ></meta-resource>
                </div>
                <hite-svg-theme
                  slot="reference"
                  :icon="{
                    dark: '#icon-tongbushezhi',
                    light: '#icon-tongbushezhi',
                  }"
                />
              </el-popover>
            </span>
          </el-tooltip>

          <!-- 网段同步 -->
          <el-tooltip key="sync-network" content="网段同步" placement="bottom">
            <span class="tools-item">
              <el-popover
                placement="bottom-start"
                trigger="click"
                :visible-arrow="false"
                @show="showNetwork"
              >
                <hite-ip-range
                  ref="syncIpNetwork"
                  v-model="toolConfig.syncIp"
                  :multiple="true"
                  :inputMaxWidth="222"
                  :modes="['subnet', 'range']"
                ></hite-ip-range>
                <hite-svg-theme
                  slot="reference"
                  :icon="{
                    dark: '#icon-a-Group8315',
                    light: '#icon-a-Group8315',
                  }"
                />
              </el-popover>
            </span>
          </el-tooltip>
        </template>
      </template>

      <!-- 下标（文字）颜色 -->
      <!-- <el-tooltip key="label-color" content="下标颜色" placement="bottom">
        <hite-color-picker
          v-model="toolConfig.labelColor"
          @change="activeChangeColor"
          class="topo-color-picker"
        />
      </el-tooltip> -->

      <!-- 告警回放 -->
      <el-tooltip
        v-if="$$hiteConfig.topo.config.toolbar.alarmCallBack && !isEdit"
        content="故障回溯"
        placement="bottom"
      >
        <span @click="clickToolItem('alarmRePlay')" class="tools-item">
          <hite-svg-theme icon="#icon-gaojinghuifang" />
        </span>
      </el-tooltip>

      <!-- 自动发现 -->
      <el-tooltip
        v-if="graph"
        v-permission="['monitor:topology:discover']"
        content="自动发现"
        placement="bottom"
      >
        <span @click="clickToolItem('find')" class="tools-item">
          <hite-svg-theme icon="#icon-faxian-tuoputu" />
        </span>
      </el-tooltip>

      <!-- LLDP -->
      <el-tooltip
        v-if="$$hiteConfig.topo.config.toolbar.lldpView && !isEdit"
        key="lldpView"
        content="LLDP视图"
        placement="bottom"
      >
        <span class="tools-item" @click="clickToolItem('lldpView')">
          <hite-svg-theme :icon="'#icon-LLDPshitu'" />
        </span>
      </el-tooltip>

      <!-- 快捷帮助 -->
      <el-tooltip key="help-topo" content="快捷帮助" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" v-model="helpVisible">
            <div class="help-topo">
              <div class="full-columns">
                <div class="card-panel">
                  <div class="item">
                    <span v-for="item in alarmLevelOptions">
                      <span class="dot" :style="`background: ${item.color};`"
                      ></span
                      >
                      {{ item.text }}
                    </span>
                  </div>
                  <div class="offset-left item">
                    <img
                      class="special-num"
                      src="/static/images/topo/help2/alarmDes.svg"
                      alt=""
                    />
                    <span>数字：资源实时告警数量</span><br/>
                    <span>颜色：资源实时告警的最高异常等级颜色</span>
                  </div>
                </div>
              </div>
              <div class="card-panel top-box">
                <div class="col-one">
                  <div class="item">
                    <img src="/static/images/topo/help2/bubble.svg" alt="" />
                    <span>告警气泡效果</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/animation.svg" alt="" />
                    <span>告警闪烁效果</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/offline.svg" alt="" />
                    <span>资源离线状态</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/performance.svg" alt="" />
                    <span>性能光圈效果</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/rm.svg" alt="" />
                    <span>环网管理器</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/childRm.svg" alt="" />
                    <span>子环网管理器</span>
                  </div>
<!--                  <div class="item">
                    <img src="/static/images/topo/help/normal.svg" alt="" />
                    <span>经典风格</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/card.svg" alt="" />
                    <span>卡片风格</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/bubble.svg" alt="" />
                    <span>气泡效果</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/animation.svg" alt="" />
                    <span>动画闪烁</span>
                  </div>-->
                </div>
                <div class="col-two">
<!--                  <div class="item">
                    <img src="/static/images/topo/help/offline.svg" alt="" />
                    <span>资源离线状态</span>
                  </div>
                  <div
                    v-if="$$hiteConfig.topo.config.node.createStorm"
                    class="item"
                  >
                    <img src="/static/images/topo/help/hasDeleted.svg" alt="" />
                    <span>资源已被删除</span>
                  </div>
                  <div
                    v-if="$$hiteConfig.topo.config.node.createStorm"
                    class="item"
                  >
                    <img
                      src="/static/images/topo/help/performance.svg"
                      alt=""
                    />
                    <span>性能光圈</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/rm.svg" alt="" />
                    <span>环网管理设备</span>
                  </div>-->

                  <div class="item">
                    <img src="/static/images/topo/help2/normalLink.svg" alt="" />
                    <span>正常链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/errorLink.svg" alt="" />
                    <span>告警链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/deviceOff.svg" alt="" />
                    <span>疑似掉线链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/rBlockPort.svg" alt="" />
                    <span>阻塞链路与端口</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/softLink.svg" alt="" />
                    <span>软件连接链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help2/logicalLink.svg" alt="" />
                    <span>示意链路</span>
                  </div>
                </div>
<!--                <div class="col-three">
                  <div class="item">
                    <img src="/static/images/topo/help/normalLink.svg" alt="" />
                    <span>正常链路</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/errorLink.svg" alt="" />
                    <span>故障链路</span>
                  </div>

                  <div class="item">
                    <img src="/static/images/topo/help/rBlockPort.svg" alt="" />
                    <span>阻塞链路与端口</span>
                  </div>
                  <div class="item">
                    <img src="/static/images/topo/help/deviceOff.svg" alt="" />
                    <span>疑似掉线链路</span>
                  </div>
                </div>-->
              </div>



              <div
                v-if="$$hiteConfig.topo.config.node.createStorm"
                class="card-panel top-box"
              >
                <div class="col-one">
                  <div class="item">
                    <div class="title">红色包裹内为网络风暴波及的设备</div>
                    <img
                      class="net-storm"
                      src="/static/images/topo/help2/netStorm.svg"
                      alt=""
                    />
                  </div>
                </div>
                <div class="col-two">
                  <div class="item">
                    <div class="title">快捷键</div>
                    <div>
                      <p>框选 Shift + 鼠标左键拖拽</p>
                      <p>连选 Ctrl + 鼠标左键点击</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <hite-svg-theme slot="reference" icon="#icon-a-ziyuan1" />
          </el-popover>
        </span>
      </el-tooltip>

      <!-- search -->
      <!-- <hite-select
        class="tools-search"
        v-model="searchLabel"
        placeholder="请选择"
        remote
        filterable
        allow-create
        default-first-option
        @change="changeSearchLabel"
        :remote-method="remoteMethod"
      >
        <el-option-group
          v-for="group in searchResult"
          :key="group.label"
          :label="group.label"
        >
          <el-option
            v-for="item in group.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            @click.native="changeSearchLabel(item.value, false)"
          >
          </el-option>
        </el-option-group>
      </hite-select> -->
      <el-autocomplete
        ref="searchInput"
        class="tools-search"
        :popper-class="
          'topo-search-suggestion ' +
          (searchOnlyIpOrMacBtn ? 'only-ip-mac' : '')
        "
        value-key="label"
        v-model="searchLabel"
        :fetch-suggestions="querySearch"
        placeholder="请输入内容"
        @select="autocompleteSelect"
        @keydown.native="onEnterInput"
        @input="checkIfIpOrMac"
      >
        <template slot-scope="{ item }">
          <span v-if="item.catogory === 'hidden'" style="display: none"></span>
          <span
            :title="`${item.label}`"
            :class="getOptionClass(item.value)"
            v-else
            >{{ item.label }}</span
          >
        </template>
        <div slot="append" class="search-append">
          <div class="button-item" @click="autocompleteSearch">
            <el-tooltip content="查询" placement="bottom">
              <hite-button icon="el-icon-search"></hite-button>
            </el-tooltip>
          </div>
          <!-- <div class="button-item" @click="clickToolItem('ip-location')">
            <el-tooltip content="IP定位" placement="bottom">
              <hite-button icon="&#xe6b3;"></hite-button>
            </el-tooltip>
          </div> -->
        </div>
      </el-autocomplete>

      <div v-if="showSaveTip && !isEdit" class="save-tip">
        <p class="text">
          <i class="el-icon-info icon" />
          提示：当前拓扑图图元位置已修改，是否保存？
        </p>
        <hite-button class="btn" @click="clickToolItem('save')"
          >确认</hite-button
        >
        <hite-button
          class="btn"
          type="default"
          @click="clickToolItem('gotoLastSaveData')"
          >还原</hite-button
        >
      </div>

      <el-tooltip
        key="statistic"
        class="statistic"
        v-permission="handlePermission()"
        content="资源统计"
        placement="bottom"
      >
        <el-popover placement="bottom-start" v-model="statisVisible">
          <span
            slot="reference"
            @click="clickToolItem('statistic')"
            class="tools-item"
          >
            <hite-svg-theme icon="#icon-ziyuantongji" />
          </span>
          <el-table
            class="statistic-table"
            header-row-class-name="table-header"
            :data="tableData"
            border
            height="300"
            :summary-method="getSummaries"
            show-summary
          >
            <el-table-column prop="metaClass" label="资源类型" width="150">
            </el-table-column>
            <el-table-column prop="count" sortable label="数量">
            </el-table-column>
            <el-table-column prop="onLine" sortable label="在线">
            </el-table-column>
            <el-table-column prop="offLine" sortable label="离线">
            </el-table-column>
          </el-table>
        </el-popover>
      </el-tooltip>

      <DiscoveryDialog
        :plan="discovery.plan"
        :mode="discovery.mode"
        v-if="discovery.visible"
        @done="closeDiscovery"
      ></DiscoveryDialog>
      <TopoListLocation
        :title="searchLabelIsIp ? 'IP定位' : searchLabelIsMac ? 'MAC定位' : ''"
        :searchLabel="searchLabel"
        :locationData="locationData"
        :getLeftTree="getLeftTree"
        ref="topoListLocation"
      />
      <result-dialog
        v-if="resultCfg.visible"
        key="resultDialog"
        :visible="resultCfg.visible"
        :id="resultCfg.id"
        @close="closeResultDialog"
      ></result-dialog>
    </div>
  </div>
</template>

<script lang="ts">
import DiscoveryDialog from "@/app/discovery/quick/dialog.vue";
import TopoListLocation from "@/app/monitor/topology/childComps/TopoListLocation.vue";
import metaResource from "@/app/components/meta/resource/index.vue";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import utils from "@/utils/utils.js";

import {
  alignOptions,
  layoutOptions,
  nodeLabelOptions,
  linkLabelOptions,
} from "../constant.js";
import { executeAnimation, isWholeNetTopo } from "../g6Assets/utils.js";
import { getByIpOrMac } from "@/api/topology";

const SPECIAL = "~special~";
export default {
  name: "TopoTool",
  props: {
    topoConfig: {},
    graph: {},
    currentTopoId: {},
    alarmLevel: {},
    loadTopo: false,
    isSubnet: false,
    isSaving: false,
    getLeftTree: Function,
  },
  data() {
    const alarmOptions = this.__getTopoAlarmLevel();
    let alarmOpsTemp = [];
    Object.keys(alarmOptions).forEach((item) => {
      const alarmObj = alarmOptions[item];
      alarmOpsTemp.push({
        color: alarmObj.color,
        class: alarmObj.name,
        text: alarmObj.label,
        level: Number(item),
      });
    });
    alarmOpsTemp.reverse();

    return {
      activeType: false,
      showAddList: false,
      dragElementType: "",
      isEdit: false,
      toolConfig: this.topoConfig,
      alignType: "",
      alignOptions,
      layoutOptions,
      layoutType: "",
      searchLabel: "",
      diffs: 0,
      alarmLevelOptions: alarmOpsTemp,
      alarmTypes: [
        {
          class: "bubble",
          text: "气泡",
          level: 0,
        },
        ...alarmOpsTemp,
      ],
      nodeLabelOptions,
      linkLabelOptions,
      alarmLevelRadio: 0,
      alarmLevelSlider: 1,
      discovery: {
        visible: false,
        plan: {
          label: "拓扑发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "",
          discoverLink: 1,
        },
      },
      nodeLabelType: [],
      linkLabelType: [],
      searchResult: [],
      lastSearchItem: null,
      showNodeStyle: true,
      addResource: null,
      showAlarmSliderTip: true,
      helpVisible: false,
      statisVisible: false,
      disabledDagreLayout: false,
      searchLabelIsIp: false,
      searchLabelIsMac: false,
      searchOnlyIpOrMacBtn: false,
      topoListLocationPage: [],
      locationData: null,
      showSaveTip: false,
      tableData: [],
      resultCfg: {
        visible: false,
        id: null,
      },
    };
  },

  components: {
    metaResource,
    DiscoveryDialog,
    ResultDialog,
    TopoListLocation,
  },

  watch: {
    topoConfig(newVal) {
      this.toolConfig = newVal;
      this.searchLabel = "";
      if (newVal.nodeLabelType) {
        this.nodeLabelType = newVal.nodeLabelType;
      }
      if (newVal.linkLabelType) {
        this.linkLabelType = newVal.linkLabelType;
      }
      if (Number(newVal.alarmLevel) === 0) {
        this.alarmLevelRadio = 0;
        this.alarmLevelSlider = 1;
      } else {
        this.alarmLevelRadio = 1;
        this.alarmLevelSlider = newVal.alarmLevel;
      }
    },
  },

  computed: {
    hasDeletedNodes() {
      const deletedNodes = this.graph.getNodes().filter((item) => {
        const model = item.getModel();
        if (model) {
          if (model.config.hasDeleted) {
            return true;
          } else {
            return false;
          }
        }
      });
      return deletedNodes.length > 0;
    },
  },

  mounted() {},

  methods: {
    clickToolItem(type, value) {
      if (this.isSaving) {
        return;
      }
      this.activeType = this.activeType === type ? "" : type;
      this.$emit("emitToolsClick", this, ...arguments);
    },
    autocompleteSearch() {
      this.removeLinkIp();
      this.clickToolItem("search");
    },
    activeChangeColor(val) {
      this.toolConfig.labelColor = val;
      this.clickToolItem("labelColor");
    },
    changeLayoutType(item) {
      if (item.value === "dagre" && this.disabledDagreLayout) {
        return;
      }
      this.layoutType = item.value;
      this.clickToolItem("layoutType");
      this.disabledDagreLayout = false;
    },
    changeAlignType(item) {
      this.alignType = item.value;
      this.clickToolItem("alignType");
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },

    querySearch(queryString, cb) {
      // const suggestList = this.graph.getNodes().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // const suggestListEdges = this.graph.getEdges().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // const suggestListCombos = this.graph.getCombos().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // suggestList.push(...suggestListEdges, ...suggestListCombos);
      // const results = queryString
      //   ? suggestList.filter(this.createFilter(queryString))
      //   : suggestList;
      // // 调用 callback 返回建议列表的数据
      const groupResult = this.searchResult.map((item) => item.options);
      let result = groupResult.flat();
      if (this.searchLabel != null && this.searchLabel !== "") {
        result = result.filter((item) => item.label.includes(this.searchLabel));
      }
      // 回调参数的数组为空，Autocomplete的下拉框就不展示了。为了显示ip定位按钮，得填充一项，渲染时隐藏就行了
      if (
        (!result || result.length === 0) &&
        (this.searchLabelIsIp || this.searchLabelIsMac)
      ) {
        result.push({
          catogory: "hidden",
        });
        cb(result);
        this.searchOnlyIpOrMacBtn = true;
      } else {
        cb(result);
        this.$nextTick().then(() => {
          result && result.length > 0 && this.renderGroupTitle(result);
        });
        this.searchOnlyIpOrMacBtn = false;
      }
    },

    renderGroupTitle(result) {
      if (!result || result.length === 0) {
        return;
      }
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if (topoSuggestionDom) {
        const cates = new Set(result.map((res) => res.category));
        const ul = document.getElementsByClassName(
          "el-autocomplete-suggestion__list"
        )[0];
        const lis = ul.querySelectorAll("li");
        if (lis && lis.length > 0) {
          lis.forEach((li) => {
            nodeLabelOptions.forEach((item) => {
              li.classList.remove(`type-${item.value}`);
            });
          });
        }

        cates.forEach((cate) => {
          const span = ul.querySelector("li > span." + cate);
          if (span) {
            const parentNode = span.parentNode;
            parentNode.classList.add(`type-${cate}`);
          }
        });
      }
    },

    createFilter(queryString) {
      return (item) => {
        const textShapes = item.item
          .getContainer()
          .getChildren()
          .filter((item) => {
            if (item.get("name")) {
              return item.get("name").includes("text-shape");
            }
            return false;
          });

        let result = false;

        textShapes.forEach((text) => {
          const target = text.attr("text");
          if (target.toString().includes(queryString)) {
            result = true;
          }
        });

        return result;
      };
    },
    autocompleteSelect(e) {
      this.removeLinkIp();
      this.handleSelect(e);
    },
    handleSelect(e) {
      let val = "";
      let nodeId = null;
      if (!e) {
        return;
      }
      if (!e.value) {
        this.clickToolItem("search");
        return;
      }
      this.searchLabel = e.label;
      val = e.value.replace(SPECIAL, "");
      nodeId = val.substring(4);
      let item = this.graph.find("node", (node) => {
        return node.get("model").id === nodeId && node.getModel().showLabel;
      });

      if (!item) {
        item = this.graph.find("edge", (edge) => {
          return edge.get("model").label === this.searchLabel;
        });
      }

      if (!item) {
        item = this.graph.findById(nodeId);
      }

      if (!item) {
        this.$message.error("没有找到");
        return;
      }

      const nodes = this.graph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.graph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const combos = this.graph.getCombos();
      if (combos.length > 0) {
        combos.forEach((item) => {
          item.setState("selected", false);
        });
      }

      item.setState("selected", true);
      executeAnimation(item, this.graph);
    },

    onEnterInput(e) {
      if (e.keyCode === 13) {
        // enter
        this.removeLinkIp();
        this.handleSelect(e);
      }
    },

    formatTooltip(val) {
      const filterVal = this.alarmTypes.find(
        (item) => item.level === Number(val)
      );

      return filterVal ? filterVal.text : "-";
    },

    alarmLevelChange(val) {
      const alarmLength = Object.keys(this.__getTopoAlarmLevel()).length;

      if (this.alarmLevelRadio === 0) {
        this.toolConfig.alarmLevel = 0;
      } else {
        this.toolConfig.alarmLevel = val;
      }
      if (val === 1) {
        this.alarmLevelSlider = 1;
      }
      if (val === alarmLength + 1) {
        this.toolConfig.alarmLevel = alarmLength;
        this.alarmLevelSlider = alarmLength;
        this.showAlarmSliderTip = false;
      } else {
        this.showAlarmSliderTip = true;
      }

      const rangeMasker = document.getElementsByClassName(
        "custom-slider-masker"
      )[0];
      const SilderLength = alarmLength || 5;
      const singleSpanWidth = (100 / (SilderLength - 1)).toFixed(2);
      if (rangeMasker) {
        const max =
          this.toolConfig.alarmLevel - 1 < SilderLength
            ? this.toolConfig.alarmLevel - 1
            : this.toolConfig.alarmLevel;
        rangeMasker.style.width = (val - 1) * singleSpanWidth + "%";
      }
    },

    rePaintSlider() {
      if (!this.$refs.alarmLevelSlider) {
        return;
      }
      const sliderContainer = this.$refs.alarmLevelSlider.$el;
      const sliderBar =
        sliderContainer.getElementsByClassName("el-slider__runway")[0];

      const isExist = sliderContainer.getElementsByClassName("custom-range")[0];
      const SilderLength = Object.keys(this.__getTopoAlarmLevel()).length || 5;
      const singleSpanWidth = (100 / (SilderLength - 1)).toFixed(2);

      if (!isExist) {
        const customRange = document.createElement("div");
        customRange.className = "custom-range";
        const fragment = document.createDocumentFragment();
        this.alarmTypes.forEach((item, index) => {
          if (index > 0) {
            const span = document.createElement("span");
            span.className = item.class;
            if (index === this.alarmTypes.length - 1) {
              span.className += " last";
            }
            span.style.background = item.color;
            span.style.width = `${singleSpanWidth}%`;
            fragment.appendChild(span);
          }
        });

        const rangeMasker = document.createElement("div");
        rangeMasker.className = "custom-slider-masker";
        var temp = (this.toolConfig.alarmLevel - 1) * singleSpanWidth + "%";
        rangeMasker.style.width = temp;

        fragment.appendChild(rangeMasker);

        customRange.appendChild(fragment);
        sliderBar.appendChild(customRange);
      }
    },

    closeDiscovery(id) {
      this.discovery.visible = false;
      if (id != null) {
        this.openResultDialog({ id });
      }
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = {
        visible: false,
        id: null,
      };
    },

    changeNodeLabelType(val) {
      this.toolConfig.nodeLabelType = val;
      this.clickToolItem("nodeLabel");
    },

    changeLinkLabelType(val) {
      this.toolConfig.linkLabelType = val;
      this.clickToolItem("edgeLabel");
    },

    getTopoSearchResult() {
      const { nodes, edges, combos } = this.graph.save();

      let nodesOptions = [
        { label: "图元名称", name: "labelName", options: [] },
        { label: "资源名称", name: "resourceName", options: [] },
        { label: "管理IP", name: "manageIP", options: [] },
        { label: "MAC地址", name: "MACaddress", options: [] },
      ];

      nodes.map((item) => {
        const { config } = item;
        if (item.config.isVirtualNode) {
          // 示意
          if (item.config.customLabel && item.showLabel) {
            nodesOptions[0].options.push({
              category: nodesOptions[0].name,
              label: item.config.customLabel,
              value: this.specialId("vrno", item.id),
            });
          }
        } else {
          let label = "";
          // 物理
          if (config.resourceInfo) {
            for (let i = 0; i < nodeLabelOptions.length; i++) {
              let index = 0;
              const whichLabel = nodeLabelOptions[i].value;
              const { ip, mac } = config.resourceInfo;
              switch (whichLabel) {
                case nodeLabelOptions[0].value:
                  index = 0;
                  label = config.customLabel || item.label;
                  break;
                case nodeLabelOptions[1].value:
                  index = 1;
                  label = config.resourceInfo.label;
                  break;
                case nodeLabelOptions[2].value:
                  index = 2;
                  label = ip;
                  break;
                case nodeLabelOptions[3].value:
                  index = 3;
                  label = mac;
                  break;
              }
              if (label) {
                nodesOptions[index].options.push({
                  category: nodesOptions[index].name,
                  label,
                  value: this.specialId(
                    nodeLabelOptions[index].value.substring(0, 4),
                    item.id
                  ),
                });
              }
            }
          }

        }
      });

      // let edgesOptions = [
      //   { label: "链路名称", options: [] },
      //   { label: "链路-资源名称", options: [] },
      //   { label: "端口", options: [] },
      // ];

      // edges.map((item) => {
      //   if (item.config.isVirtualEdge) {
      //     edgesOptions[0].options.push({
      //       label: item.label,
      //       value: this.specialId("vred", item.id),
      //     });
      //   } else {
      //     const { config } = item;
      //     const { fromPortName, toPortName } = config.resourceInfo;
      //     if (config.linkLabelType) {
      //       for (let i = 0; i < config.linkLabelType.length; i++) {
      //         let label = "";
      //         let index = 0;
      //         const whichLabel = config.linkLabelType[i];
      //         switch (whichLabel) {
      //           case linkLabelOptions[0].value:
      //             index = 0;
      //             label = config.labelName;
      //             break;
      //           case linkLabelOptions[1].value:
      //             index = 1;
      //             label = config.resourceInfo.label;
      //             break;
      //           case linkLabelOptions[2].value:
      //             index = 2;
      //             label = `[${fromPortName || "空"}]-[${toPortName || "空"}]`;
      //             break;
      //         }
      //         if (label) {
      //           edgesOptions[index].options.push({
      //             label,
      //             value: this.specialId(
      //               linkLabelOptions[i].value.substring(0, 4),
      //               item.id
      //             ),
      //           });
      //         }
      //       }
      //     }
      //   }
      // });

      // let combosOptions = [{ label: "分组名称", options: [] }];
      // combos.map((item) => {
      //   combosOptions[0].options.push({
      //     label: item.label,
      //     value: this.specialId("comb", item.id),
      //   });
      // });

      this.searchResult = [
        ...nodesOptions,
        // ...edgesOptions,
        // ...combosOptions
      ];
    },

    // changeSearchLabel(val, focus = true) {
    //   if (val === "") {
    //     return;
    //   }
    //   if (val.includes(SPECIAL)) {
    //     val = val.replace(SPECIAL, "");
    //     const trueId = val.substring(4);
    //     const target = this.graph.findById(trueId);
    //     if (this.lastSearchItem) {
    //       this.lastSearchItem.setState("selected", false);
    //     }
    //     if (target) {
    //       // 精确点击
    //       target.setState("selected", true);
    //       this.lastSearchItem = target;

    //       const model = target.getModel();
    //       const combo = this.graph.findById(model.parentId.toString());
    //       if (combo) {
    //         const comboModel = combo.getModel();
    //         if (comboModel.collapsed && model.parentId) {
    //           combo.update({
    //             config: {
    //               ...comboModel.config,
    //               selectedItem: target,
    //             },
    //           });
    //         }
    //       }

    //       executeAnimation(target, this.graph, focus);
    //     }
    //   } else {
    //     // 模糊搜索
    //     this.clickToolItem("search");
    //     // 清空方便实现重复搜索
    //     setTimeout(() => {
    //       // this.searchLabel = "";
    //     }, 1000);
    //   }
    // },

    specialId(prefix, id) {
      return prefix + id + SPECIAL;
    },

    handlePermission() {
      const isTrueRole =
        this.$store.getters.roles.includes("subnetTopology") ||
        this.$store.getters.roles.includes("administrator");
      return isTrueRole || [`topology:id:${this.currentTopoId}:edit`];
      // if (this.toolConfig.name === "default_topology") {
      //   return true;
      // } else {
      // }
    },
    isWholeNetTopo(name) {
      return isWholeNetTopo(name);
    },
    showNetwork() {
      this.$refs.syncIpNetwork.resetInputHeight();
    },

    // remoteMethod() {
    //   console.log("!");
    // },

    getOptionClass(type) {
      // src\app\monitor\topology\constant.js
      // 示意图元特殊处理
      if (type.includes("vrno")) {
        return nodeLabelOptions[0].value;
      }

      const result = nodeLabelOptions.filter((item) => {
        let prefixType = item.value.substring(0, 4);
        if (type.includes(prefixType)) {
          return true;
        }
      });

      if (result.length === 0) {
        return;
      }
      return result[0].value;
    },

    showAddResource(val) {
      this.clickToolItem("addResource", val);
    },
    checkNodeSelected() {
      const selectedNodes = this.graph.findAllByState("node", "selected");
      if (selectedNodes && selectedNodes.length > 1) {
        this.disabledDagreLayout = true;
      } else {
        this.disabledDagreLayout = false;
      }
    },

    getResourceStatistic() {},

    showStatistic() {
      this.tableData = [];
      try {
        // ! this code may carsh because of config is null or undefined, so using trycatch in case of this situation.
        let nodeList = this.graph
          .getNodes()
          .filter((item) => item.getModel().config.resourceInfo)
          .map((item) => item.getModel().config.resourceInfo);

        // 找出有效metaClass
        nodeList = nodeList.filter((item) => item.metaClass);

        const metaClassArr = Object.entries(
          Object.groupBy(nodeList, (item) => item.metaClass)
        );

        metaClassArr.forEach((item) => {
          let row = {
            metaClass: this.__getMetaLabel(item[0]),
            count: item[1].length,
            onLine: 0,
            offLine: 0,
          };

          item[1].forEach((device) => {
            if (
              device.workingState === "online" ||
              device.metaClass === "hubDevice"
            ) {
              row.onLine++;
            } else {
              row.offLine++;
            }
          });

          this.tableData.push(row);
        });

        this.tableData.sort((a, b) => {
          return b.count - a.count;
        });
      } catch (error) {
        console.error(error);
      }
    },

    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (!values.every((value) => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          sums[index] += "";
        } else {
          sums[index] = "N/A";
        }
      });

      return sums;
    },
    checkIfIpOrMac(val) { // 返回true，代表本拓扑图有此ip或者mac
      let searchLabelIsIp = false;
      let searchLabelIsMac = false;
      if (utils.isIpAddress(val)) {
        searchLabelIsIp = true;
      } else if (utils.isMac(val)) {
        searchLabelIsMac = true;
      }
      this.searchLabelIsIp = searchLabelIsIp
      this.searchLabelIsMac = searchLabelIsMac
      // 如果此拓扑图有此IP或者MAC，则不出现定位按钮
      if (searchLabelIsIp || searchLabelIsMac) {
        if(searchLabelIsIp) {
          const ipOptions = this.searchResult.find(s => s.name === 'manageIP').options
          if(ipOptions.findIndex(io => io.label === val) >= 0) {
            this.removeLocationButtonDom()
            return true
          }
        } else if(searchLabelIsMac) {
          const macOptions = this.searchResult.find(s => s.name === 'MACaddress').options
          if(macOptions.findIndex(io => io.label === val) >= 0) {
            this.removeLocationButtonDom()
            return true
          }
        }
        this.createLocationButtonDom()
      } else {
        this.removeLocationButtonDom()
      }
      return false
    },
    startLocationNode() {
      const type = this.searchLabelIsIp ? "ip" : "mac";
      const term_node = this.graph.findById("term_node_id");
      this.graph.removeItem(term_node);
      const term_edge = this.graph.findById("term_edge_id");
      this.graph.removeItem(term_edge);

      const nodes = this.graph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.graph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const combos = this.graph.getCombos();
      if (combos.length > 0) {
        combos.forEach((item) => {
          item.setState("selected", false);
        });
      }
      this.removeLinkIp();
      getByIpOrMac(type, this.searchLabel).then((res) => {
        if (res.status == 200) {
          let ips = [];
          let mac = "";
          let resourceId = null;
          this.locationData = res.data;
          const isTerminal = this.locationData.terminal;
          if (isTerminal) {
            if (this.locationData.terminalLocationModel) {
              if (
                this.locationData.terminalLocationModel.topologyList &&
                this.locationData.terminalLocationModel.topologyList.findIndex(
                  (item) => item.id === this.currentTopoId
                ) >= 0
              ) {
                this.locationNodeByInitSearchLabel();
                return;
              }
              this.topoListLocationPage =
                this.locationData.terminalLocationModel.topologyList;
              ips = this.locationData.terminalLocationModel.ips;
              mac = this.locationData.terminalLocationModel.mac;
              resourceId = this.locationData.terminalLocationModel.resourceId;
            } else {
              this.topoListLocationPage = [];
            }
          } else {
            if (this.locationData.topologyLocationModel) {
              if (
                this.locationData.topologyLocationModel.topologyList &&
                this.locationData.topologyLocationModel.topologyList.findIndex(
                  (item) => item.id === this.currentTopoId
                ) >= 0
              ) {
                this.locationNodeByInitSearchLabel();
                return;
              }
              this.topoListLocationPage =
                this.locationData.topologyLocationModel.topologyList;
              ips = this.locationData.topologyLocationModel.ips;
              mac = this.locationData.topologyLocationModel.mac;
              resourceId = this.locationData.topologyLocationModel.resourceId;
            } else {
              this.topoListLocationPage = [];
            }
          }
          if (
            (ips && ips.length > 0) ||
            (mac != null && mac !== "") ||
            (resourceId != null && resourceId !== "")
          ) {
            let item = this.graph.find("node", (node) => {
              return type === "ip"
                ? ips.includes(node.get("model").ip)
                : mac === node.get("model").mac;
            });
            if (!item && resourceId != null && resourceId !== "") {
              item = this.graph.find("node", (node) => {
                return node.get("model").resourceId === resourceId;
              });
            }
            if (item) {
              this.handleSelect({
                value: this.specialId(
                  type === "ip"
                    ? nodeLabelOptions[2].value.substring(0, 4)
                    : nodeLabelOptions[3].value.substring(0, 4),
                  item.get("model").id
                ),
                label:
                  type === "ip" ? item.get("model").ip : item.get("model").mac,
              });
              this.$refs.searchInput.suggestions = [];
            } else if (
              this.topoListLocationPage &&
              this.topoListLocationPage.length > 0
            ) {
              this.$refs.searchInput.suggestions = [];
              this.openTopoListLocationDialog();
            } else {
              this.$message.error("没有找到");
            }
          } else {
            this.$message.error("没有找到");
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    // 进入拓扑图时，如果searchLabel不为空，则进行定位
    locationNodeByInitSearchLabel() {
      if (this.searchLabel == null || this.searchLabel === "") {
        return;
      }
      // 终端定位（不在拓扑中）
      if (
        this.locationData &&
        this.locationData.terminal &&
        this.locationData.terminalLocationModel
      ) {
        const linkResourceIds =
          this.locationData.terminalLocationModel.linkId.split(";");
        let linkIndex = -1;
        const linkNode = this.graph.find("node", (node) => {
          const idx = linkResourceIds.findIndex(
            (linkResourceId) =>
              node.get("model").resourceId === parseInt(linkResourceId)
          );
          if (idx >= 0) {
            linkIndex = idx;
            return true;
          }
          return false;
        });
        const linkPort =
          linkIndex >= 0
            ? this.locationData.terminalLocationModel.linkPort.split(";")[
                linkIndex
              ]
            : null;
        const linkResourceId =
          linkIndex >= 0 ? linkResourceIds[linkIndex] : null;
        this.addTerminateNode(
          linkNode,
          linkPort,
          linkResourceId,
          this.locationData.terminalLocationModel.linkIp
        );
        this.addTerminateEdge(linkNode, linkPort, linkResourceId);
      } else if (
        this.locationData &&
        !this.locationData.terminal &&
        this.locationData.topologyLocationModel
      ) {
        const resourceId = this.locationData.topologyLocationModel.resourceId;
        const currentNode = this.graph.find("node", (node) => {
          return node.getModel().resourceId === resourceId;
        });
        if (!currentNode) {
          console.trace('!!!');
          this.$message.error("没有找到");
          return;
        }
        if (
          utils.isIpAddress(this.searchLabel) &&
          this.searchLabel !== currentNode.getModel().ip
        ) {
          this.addLinkIp(currentNode, this.searchLabel, resourceId);
        }
        this.$nextTick(() => {
          currentNode.setState("selected", true);
          executeAnimation(currentNode, this.graph);
        });
      } else {
        this.$nextTick(() => {
          this.clickToolItem("search");
        });
      }
    },
    addTerminateNode(linkNode, linkPort, linkResourceId, linkIp) {
      let newNodeX = 0;
      let newNodeY = 0;
      if (linkNode) {
        const xy = this.calcBlankSpace(linkNode);
        newNodeX = xy[0];
        newNodeY = xy[1];
      } else {
        const rightTop = { x: [], y: [] };
        this.graph.getNodes().forEach((item) => {
          const model = item.getModel();
          rightTop.x.push(model.x);
          rightTop.y.push(model.y);
        });
        newNodeX = Math.max(...rightTop.x);
        newNodeY = Math.min(...rightTop.y);
      }
      const addModel = {
        id: "term_node_id",
        label: this.searchLabel,
        img: "/static/images/topo/terminal-location-node.svg",
        type: "topo-node-terminal",
        config: {
          linkNode: linkNode ? linkNode.getModel() : null,
          fontSize: this.topoConfig.nodeFontSize,
          linkResourceId: linkResourceId,
          linkPort: linkPort,
        },
        width: this.topoConfig.nodeSize,
        height: this.topoConfig.nodeSize,
        x: newNodeX,
        y: newNodeY,
      };
      if (this.topoConfig.labelColor) {
        addModel.style = {
          text: {
            color: this.topoConfig.labelColor,
          },
        };
      }
      this.graph.addItem("node", addModel);
      let newNode = null;
      this.$nextTick(() => {
        this.graph.getNodes().forEach((item) => {
          const model = item.getModel();
          if (
            model.resourceId === parseInt(linkResourceId) ||
            model.id === addModel.id
          ) {
            item.setState("selected", true);
            if (model.id === addModel.id) {
              newNode = item;
            }
          } else {
            item.setState("selected", false);
          }
        });
        const node = linkNode || newNode;
        if (
          linkIp != null &&
          linkIp !== "" &&
          linkIp !== linkNode.getModel().ip
        ) {
          this.addLinkIp(linkNode, linkIp, linkResourceId);
        }
        this.$nextTick(() => {
          node && executeAnimation(linkNode, this.graph);
        });
      });
    },
    addTerminateEdge(linkNode, linkPort, linkResourceId) {
      let edge = {
        id: "term_edge_id",
        config: {
          linkNode: linkNode ? linkNode.getModel() : null,
          linkPort: linkPort,
          linkResourceId: linkResourceId,
          linkLabelType: this.topoConfig.linkLabelType,
          fontSize: this.topoConfig.nodeFontSize,
        },
        type: "topo-edge-terminal",
        source: linkNode.get("model").id,
        target: "term_node_id",
        label: linkPort,
        style: {
          text: {
            color: this.topoConfig.lineTextColor,
          },
        },
        labelCfg: {
          style: {
            fill: this.topoConfig.labelColor,
          },
        },
      };
      this.graph.addItem("edge", edge);
    },
    addLinkIp(linkNode, linkIp, linkResourceId) {
      if (!linkNode) {
        return;
      }
      const group = linkNode.getContainer();
      const linkModel = linkNode.getModel();
      const linkConfig = linkModel.config;
      const boxWidth = linkModel.width;
      const boxHeight = linkModel.height;
      const textFontSize =
        linkConfig.fontSize || 12 || Math.round((boxWidth * 12) / 50);
      let indexHeight = (16 * textFontSize) / 16;
      if (linkConfig.nodeLabelType && linkConfig.nodeLabelType.length > 0) {
        const labelShapes = linkConfig.nodeLabelType.map(
          (label) => `node-text-shape-${label}`
        );
        const shapes = group.findAll(() => true);
        shapes.forEach((item) => {
          const shapeName = item.get("name");
          if (labelShapes.includes(shapeName)) {
            indexHeight += (16 * textFontSize) / 16;
          }
        });
      }
      group.addShape("text", {
        attrs: {
          text: linkIp,
          x: boxWidth / 2,
          y: Math.round(boxHeight + indexHeight - 8),

          fontSize: textFontSize,
          textAlign: "center",
          textBaseline: "middle",
          fill: "#34982A",
        },
        // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        name: "link-ip-shape",
      });
    },
    removeLinkIp() {
      const group = this.graph.getGroup();
      const linkIpShape = group.find(function (item) {
        return item.get("name") === "link-ip-shape";
      });
      if (linkIpShape) {
        linkIpShape.getParent().removeChild(linkIpShape);
      }
    },
    openTopoListLocationDialog() {
      this.$refs.topoListLocation.openTopoListLocationDialog(
        this.topoListLocationPage
      );
    },
    calcBlankSpace(linkNode) {
      // 在linkNode的周围画一个距离linkNode 400到400+nodeSize的正方形环，然后看这个环内是否有空间能容纳终端图标
      const nodeSize = this.toolConfig.nodeSize + 40;
      const lx = linkNode.getModel().x;
      const ly = linkNode.getModel().y;
      const points = this.graph.getNodes().map((node) => {
        return [node.getModel().x, node.getModel().y];
      });
      const rightRange = {
        x: [lx + 400, lx + 400 + nodeSize],
        y: [ly - 400 - nodeSize, ly + 400 + nodeSize],
        nodes: [],
      };
      const leftRange = {
        x: [lx - 400 - nodeSize, lx - 400],
        y: [ly - 400 - nodeSize, ly + 400 + nodeSize],
        nodes: [],
      };
      const topRange = {
        x: [lx - 400, lx + 400],
        y: [ly - 400 - nodeSize, ly - 400],
        nodes: [],
      };
      const bottomRange = {
        x: [lx - 400, lx + 400],
        y: [ly + 400, ly + 400 + nodeSize],
        nodes: [],
      };
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        const nodex = point[0];
        const nodey = point[1];
        if (
          nodex >= lx + 400 &&
          nodex <= lx + 400 + nodeSize &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly + 400 + nodeSize
        ) {
          rightRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 - nodeSize &&
          nodex <= lx - 400 &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly + 400 + nodeSize
        ) {
          leftRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 &&
          nodex <= lx + 400 &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly - 400
        ) {
          topRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 &&
          nodex <= lx + 400 &&
          nodey >= ly + 400 &&
          nodey <= ly + 400 + nodeSize
        ) {
          bottomRange.nodes.push(point);
        }
      }
      rightRange.nodes.sort((a, b) => {
        const ay = a[1];
        const by = b[1];
        return ay - by;
      });
      leftRange.nodes.sort((a, b) => {
        const ay = a[1];
        const by = b[1];
        return ay - by;
      });
      topRange.nodes.sort((a, b) => {
        const ax = a[0];
        const bx = b[0];
        return ax - bx;
      });
      bottomRange.nodes.sort((a, b) => {
        const ax = a[0];
        const bx = b[0];
        return ax - bx;
      });
      if (rightRange.nodes.length == 0) {
        return [rightRange.x[0] + nodeSize / 2, ly];
      }
      if (leftRange.nodes.length == 0) {
        return [leftRange.x[0] + nodeSize / 2, ly];
      }
      if (topRange.nodes.length == 0) {
        return [lx, topRange.y[0] + nodeSize / 2];
      }
      if (bottomRange.nodes.length == 0) {
        return [lx, bottomRange.y[0] + nodeSize / 2];
      }

      if (rightRange.y[0] + nodeSize < rightRange.nodes[0][1]) {
        return [
          rightRange.x[0] + nodeSize / 2,
          (rightRange.y[0] + rightRange.nodes[0][1]) / 2,
        ];
      }
      if (
        rightRange.nodes[rightRange.nodes.length - 1][1] + nodeSize <
        rightRange.y[1]
      ) {
        return [
          rightRange.x[0] + nodeSize / 2,
          (rightRange.nodes[rightRange.nodes.length - 1][1] + rightRange.y[1]) /
            2,
        ];
      }
      for (let i = 0; i < rightRange.nodes.length - 1; i++) {
        const preNode = rightRange.nodes[i];
        const nextNode = rightRange.nodes[i + 1];
        if (preNode[1] + nodeSize <= nextNode[1]) {
          return [
            rightRange.x[0] + nodeSize / 2,
            (preNode[1] + nextNode[1]) / 2,
          ];
        }
      }
      if (leftRange.y[0] + nodeSize < leftRange.nodes[0][1]) {
        return [
          leftRange.x[0] + nodeSize / 2,
          (leftRange.y[0] + leftRange.nodes[0][1]) / 2,
        ];
      }
      if (
        leftRange.nodes[leftRange.nodes.length - 1][1] + nodeSize <
        leftRange.y[1]
      ) {
        return [
          leftRange.x[0] + nodeSize / 2,
          (leftRange.nodes[leftRange.nodes.length - 1][1] + leftRange.y[1]) / 2,
        ];
      }
      for (let i = 0; i < leftRange.nodes.length - 1; i++) {
        const preNode = leftRange.nodes[i];
        const nextNode = leftRange.nodes[i + 1];
        if (preNode[1] + nodeSize <= nextNode[1]) {
          return [
            leftRange.x[0] + nodeSize / 2,
            (preNode[1] + nextNode[1]) / 2,
          ];
        }
      }
      if (topRange.x[0] + nodeSize < topRange.nodes[0][0]) {
        return [
          (topRange.x[0] + topRange.nodes[0][0]) / 2,
          topRange.y[0] + nodeSize / 2,
        ];
      }
      if (
        topRange.nodes[topRange.nodes.length - 1][0] + nodeSize <
        topRange.x[1]
      ) {
        return [
          (topRange.x[1] + topRange.nodes[topRange.nodes.length - 1][0]) / 2,
          topRange.y[0] + nodeSize / 2,
        ];
      }
      for (let i = 0; i < topRange.nodes.length - 1; i++) {
        const preNode = topRange.nodes[i];
        const nextNode = topRange.nodes[i + 1];
        if (preNode[0] + nodeSize <= nextNode[0]) {
          return [(preNode[0] + nextNode[0]) / 2, topRange.y[0] + nodeSize / 2];
        }
      }
      if (bottomRange.x[0] + nodeSize < bottomRange.nodes[0][0]) {
        return [
          (bottomRange.x[0] + bottomRange.nodes[0][0]) / 2,
          bottomRange.y[0] + nodeSize / 2,
        ];
      }
      if (
        bottomRange.nodes[bottomRange.nodes.length - 1][0] + nodeSize <
        bottomRange.x[1]
      ) {
        return [
          (bottomRange.x[1] +
            bottomRange.nodes[bottomRange.nodes.length - 1][0]) /
            2,
          bottomRange.y[0] + nodeSize / 2,
        ];
      }
      for (let i = 0; i < bottomRange.nodes.length - 1; i++) {
        const preNode = bottomRange.nodes[i];
        const nextNode = bottomRange.nodes[i + 1];
        if (preNode[0] + nodeSize <= nextNode[0]) {
          return [
            (preNode[0] + nextNode[0]) / 2,
            bottomRange.y[0] + nodeSize / 2,
          ];
        }
      }
      return [lx, ly];
    },
    createLocationButtonDom() {
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if (topoSuggestionDom) {
        const locationDiv = topoSuggestionDom.querySelector(".location-div");
        if (locationDiv) {
          const locationSpan = locationDiv.querySelector(".location-span");
          if (locationSpan) {
            locationSpan.innerHTML = this.searchLabelIsIp
              ? "IP定位"
              : "MAC定位";
          } else {
            const span = document.createElement("span");
            span.classList.add("location-span");
            span.innerHTML = this.searchLabelIsIp ? "IP定位" : "MAC定位";
            span.onclick = this.startLocationNode;
            locationDiv.appendChild(span);
          }
        } else {
          const div = document.createElement("div");
          div.classList.add("location-div");
          const span = document.createElement("span");
          span.classList.add("location-span");
          span.innerHTML = this.searchLabelIsIp ? "IP定位" : "MAC定位";
          span.onclick = this.startLocationNode;
          div.appendChild(span);
          topoSuggestionDom.appendChild(div);
        }
      }
    },
    removeLocationButtonDom() {
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if(topoSuggestionDom) {
        const locationDiv = topoSuggestionDom.querySelector(".location-div");
        if (locationDiv) {
          const locationSpan = locationDiv.querySelector(".location-span");
          if (locationSpan) {
            locationSpan.onclick = null;
          }
          topoSuggestionDom.removeChild(locationDiv);
        }
      }
    },
    jumpInFromLocationTable() {
      const flag = this.checkIfIpOrMac(this.searchLabel)
      if(flag) {
        let item = this.graph.find("node", (node) => {
          return this.searchLabelIsIp
            ? node.get("model").ip === this.searchLabelIsIp
            : node.get("model").mac === this.searchLabelIsIp;
        })
        if(item) {
          this.removeLocationButtonDom()
          const nodes = this.graph.getNodes();
          if (nodes.length > 0) {
            nodes.forEach((item) => {
              item.setState("selected", false);
            });
          }

          const edges = this.graph.getEdges();
          if (edges.length > 0) {
            edges.forEach((item) => {
              item.setState("selected", false);
            });
          }

          const combos = this.graph.getCombos();
          if (combos.length > 0) {
            combos.forEach((item) => {
              item.setState("selected", false);
            });
          }
          item.setState("selected", true);
          executeAnimation(item, this.graph);
        } else {
          this.startLocationNode()
        }
      } else {
        this.startLocationNode()
      }
    }
  },
};
</script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .tools {
    &-panel {
      display: flex;
      align-items: center;
      padding: 2px;
      padding-left: 10px;
      padding-top: 4px;
      padding-bottom: 2px;
      width: 100%;
      background: var(--left-menu-bg);
      // background: #fafafa;
      border-bottom: 1px solid var(--leftside-body-border-color);
      height: 40px;
      transition: all 0.3s;

      &.active {
        padding-left: 60px;
      }
    }

    &-item {
      display: inline-block;
      margin-top: 3px;
      margin-left: 2px;
      margin-right: 2px;
      min-width: 26px;
      max-width: 26px;
      height: 26px;
      transition: all 0.2s;
      text-align: center;
      line-height: 26px;

      &:hover {
        cursor: pointer;
        transform: scale(1.5);
      }

      &.is-active {
        transform: scale(1.5);
      }

      i {
        font-size: 20px;
      }

      &.active {
        background: #000;
      }

      &.border {
        .hite-iconfont {
          border: 1px solid var(--text-color);
          scale: 0.9;
        }
      }
      &.not-allow {
        filter: grayscale(1);
        cursor: wait;
      }
    }

    &-divider {
      min-width: 1px;
      height: 32px;
      background-color: var(--leftside-body-border-color);
    }

    &-search {
      width: 300px;
      user-select: none;
      ::v-deep .el-icon-arrow-up {
        transform: rotate(0);
        &:before {
          content: "\e778";
        }
      }
      ::v-deep .el-input-group__append {
        text-align: center;
        padding: 0;
      }
      ::v-deep {
        .search-append {
          display: flex;
          align-items: center;
          .button-item {
            height: 100%;
            cursor: pointer;
            padding: 0 10px;
            &:first-of-type {
              border-right: 1px solid var(--input__inner-disabled-border);
            }
            > .el-button {
              margin: 0;
            }
          }
        }
      }
    }
  }

  .panel-left-enter-active,
  .panel-left-leave-active {
    transition: all 0.3s;
  }

  .panel-left-enter,
  .panel-left-leave-to {
    left: -50px;
  }

  .panel-left-enter-to,
  .panel-left-leave {
    left: 0px;
  }

  .add-list {
    transition: all 0.3s;
    position: absolute;
    top: 0;
    width: 50px;
    height: 100vh;
    // border-right: 1px solid #d9d9d9;
    border-right: 1px solid var(--leftside-body-border-color);
    // background: var(--basic-bg-color);
    background: var(--basic-bg-color);
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: hidden;

    .add-item {
      display: inline-block;
      margin-top: 5px;
      margin-bottom: 5px;
      width: 30px;
      height: 30px;
      cursor: move;

      img {
        width: 100%;
      }
    }

    .add-item-divider {
      margin: 0;
      width: 60%;
      background-color: var(--leftside-body-border-color);
    }
  }
  .save-tip {
    margin-left: 4px;
    background: rgba(20, 137, 244, 0.1);
    border-radius: 4px;
    padding: 2px;
    white-space: nowrap;
    .icon {
      color: #479df5;
    }
    .text {
      display: inline-block;
      font-size: 12px;
      color: var(--basic-font-color);
    }
    .btn {
      font-size: 12px;
    }
  }

  .statistic {
    margin-left: auto;
  }
}
</style>

<style lang="scss">
.statistic-table.el-table {
  background-color: var(--basic-bg-color);
  .table-header {
    background-color: var(--basic-bg-color);
    th.el-table__cell {
      background-color: var(--basic-bg-color);
      color: var(--text-color);
      border-bottom: 1px solid var(--header-row-class-name-border-color);
      border-right: 1px solid var(--header-row-class-name-border-color);
    }
  }
  &.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell {
    background-color: var(--basic-bg-color);
  }
  .el-table__body td.el-table__cell {
    background-color: var(--basic-bg-color);
    color: var(--text-color);
    border-bottom: 1px solid var(--header-row-class-name-border-color);
    border-right: 1px solid var(--header-row-class-name-border-color);
  }

  .el-table__footer-wrapper tr td.el-table__cell,
  .el-table__footer-wrapper tr th.el-table__cell {
    background-color: var(--basic-bg-color);
    color: var(--text-color);
    border-top: 1px solid var(--header-row-class-name-border-color);
    border-right: 1px solid var(--header-row-class-name-border-color);
    border-bottom: 1px solid var(--header-row-class-name-border-color);
  }

  tr {
    background-color: var(--basic-bg-color);
  }
}
.topo-tools-align-type-style {
  margin: 2px;
  &.float-left {
    float: left;
  }

  p {
    padding-left: 12px;
    width: 140px;
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;

    &.active,
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }

    .icon {
      display: inline-block;
      width: 24px;
      height: 24px;
    }

    .label {
      vertical-align: super;
    }
    &.layout-item-disabled {
      cursor: not-allowed;
    }
  }

  .node-style {
    padding-top: 5px;
    width: 200px;
    height: 60px;

    .icon {
      width: 70px;
      height: 50px;

      svg {
        width: 100%;
        height: 100%;
      }
    }
    .label {
      position: relative;
      top: -10px;
    }
  }

  .el-cascader-panel {
    .el-cascader-menu {
      .el-cascader-node {
        background-color: var(--basic-bg-color);
      }
    }
  }
}

.color-picker {
  position: relative;
  top: 2px;
  transform: scale(0.7);
}

.topo-search-suggestion {
  .type-labelName,
  .type-resourceName,
  .type-manageIP,
  .type-MACaddress {
    margin-top: 28px;
    position: relative;
    overflow: visible;
    &::before {
      pointer-events: none;
      display: block;
      position: absolute;
      top: -25px;
      font-size: 14px;
      color: var(--basic-font-color);
      border-top: 1px solid #e0e3ea;
      opacity: 0.7;
      width: 80%;
      line-height: 30px;
    }
  }
  .type-labelName {
    &::before {
      content: "图元名称";
    }
  }
  .type-resourceName {
    &::before {
      content: "资源名称";
    }
  }
  .type-manageIP {
    &::before {
      content: "管理IP";
    }
  }
  .type-MACaddress {
    &::before {
      content: "MAC地址";
    }
  }
  .location-div {
    height: 33px;
    padding: 0 20px;
    border-top: 1px solid #e0e3ea;
    line-height: 32px;
    .location-span {
      font-size: 14px;
      line-height: 32px;
      color: #18afff;
      cursor: pointer;
    }
  }
  &.el-autocomplete-suggestion {
    border: 1px solid var(--topo-search-suggestion-border);
    background: var(--topo-search-suggestion-bg);
    li {
      color: var(--basic-font-color);
      &.highlighted {
        background-color: var(--topo-search-suggestion-border);
      }
      &:hover {
        background-color: var(--topo-search-hover-bg);
      }
    }
  }
  &.only-ip-mac {
    .el-scrollbar {
      display: none;
    }
    .location-div {
      border-top: 0 none;
    }
  }
}

.custom-badge {
  .el-badge__content.is-fixed {
    display: flex;
    border: 0 none;
    top: 8px;
    font-size: 10px;
    right: 13px;
    height: 16px;
    padding-right: 4px;
    padding-left: 4px;
    align-items: center;
  }
}

.alarmLevelStyle {
  margin-top: -4px;
  margin-left: 10px;
  padding-right: 40px;
  float: right;
  width: 200px;
  .el-slider__bar {
    background-color: transparent;
  }

  .custom-range {
    position: absolute;
    width: 100%;
    height: 6px;
    top: -8px;
    span:last-child {
      width: 50px;
      height: 50px;
      display: block;
    }
    span {
      position: relative;
      display: inline-block;
      width: 25%;
      height: 8px;
      &.last {
        position: absolute;
        top: 7px;
      }
      &:after {
        content: "";
        display: block;
        width: 8px;
        height: 8px;
        background-color: #eee;
        position: absolute;
        top: 0px;
        right: -3px;
        border-radius: 50%;
        z-index: 1;
      }
    }
    .hint {
      border-top-left-radius: 50%;
      border-bottom-left-radius: 50%;
      // background-color: #44b2ff;
    }
    // .general {
    //   background-color: #f2eb40;
    // }
    // .lurgency {
    //   background-color: #f88240;
    // }
    // .senior {
    //   background-color: #ac2de9;
    // }
    // .urgency {
    //   background-color: #f84040;
    // }

    .custom-slider-masker {
      position: absolute;
      left: 0;
      top: 6px;
      width: 25%;
      background: #e5e7ec;
      height: 10px;
      border-radius: 4px;
    }
  }
}
.topo-color-picker {
  margin-left: 4px;
  margin-right: 4px;
  position: relative;
  top: 2px;
}
.topo-tool-check {
  width: 100%;
}
.help-topo {
  padding: 4px 8px;
  display: flex;
  flex-direction: column;
  .top-box {
    display: flex;
    .net-storm {
      width: 160px;
    }
    .col-one,
    .col-two {
      margin-right: 20px;
    }
  }
  .card-panel {
    position: relative;
    padding: 4px 12px;
    background: var(--dashboard-bg);
    border-radius: 4px;
    margin-bottom: 4px;
    .title {
      color: var(--basic-font-color);
    }
    img {
      width: 60px;
      height: 40px;
    }
    span {
      vertical-align: 15px;
      color: var(--basic-font-color);
    }
    .special-num {
      position: absolute;
      left: 12px;
      bottom: 6px;
    }
    .offset-left {
      margin-left: 16px;
    }
    .dot {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      color: #fff;
      line-height: 16px;
      text-align: center;
      font-size: 12px;
    }
  }
  .two-columns {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    height: 372px;
    gap: 4px;
  }
  .full-columns {
    .card-panel {
      img {
        width: 16px;
        height: 16px;
      }
      span {
        vertical-align: -2px;
        padding: 8px;
      }
      .offset-left {
        span {
          padding-left:60px
        }
      }
      .special-num {
        width: 60px;
        height: 40px;
      }
      img {
        width: 60px;
        height: 40px;
      }
    }
  }
}
</style>
