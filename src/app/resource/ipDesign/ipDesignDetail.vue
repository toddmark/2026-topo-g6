<template>
  <div class="container ipDesignDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" permission="monitor:componentType:edit" @click="createIP" v-if="form.name!== 'Component'">IP规划</hite-button>
        <!-- <hite-ip-range v-model="ipDesignForm.range" icon="icon-ip" :modes="['subnet','range']" default-mode="subnet" :showText="false" @confirm="confirmIpDesign"></hite-ip-range> -->
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="IP">
                      <hite-input v-model="form.ip" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="MAC地址">
                      <hite-input v-model="form.mac" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="所属资源">
                      <hite-input v-model="form.resourceName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="true"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口">
                      <hite-input v-model="form.portName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口状态">                    
                      <hite-select v-model="form.portStatus" enum="port_status" :class="form.portStatus === '1'? 'green-column': 'gray-column'" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="上联设备信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称">
                      <hite-input :value="form.connectedTo && form.connectedTo.resourceName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="IP">
                      <hite-input :value="form.connectedTo && form.connectedTo.ip" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口">
                      <hite-input :value="form.connectedTo && form.connectedTo.portName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口状态">                    
                      <hite-select :value="form.connectedTo && form.connectedTo.portStatus" enum="port_status" :class="form.connectedTo && form.connectedTo.portStatus === '1'? 'green-column': 'gray-column'" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog
      title="IP规划"
      :visible.sync="ipDesignVisible"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
    >
    <hite-form
        :model="ipDesignForm"
        :rules="ipDesignRules"
        label-position="right"
        label-width="80px"
        ref="form2"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="IP范围" prop="ipRangeStart">
              <!-- <div class="ips-wrapper">
                <input :value="ip1" ref="ip1" @keyup="e => focusValid(e, 1)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip2" ref="ip2" @keyup="e => focusValid(e, 2)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip3" ref="ip3" @keyup="e => focusValid(e, 3)" class="native-input" />
                <span class="dot">.</span>
                <input :value="ip4" ref="ip4" @keyup="e => focusValid(e, 4)" class="native-input" />
                <span class="dot split">/</span>
                <input :value="ip5" ref="ip5" @keyup="e => focusValid(e, 5)" class="native-input" />
              </div> -->
              <hite-ip-range v-model="ipDesignForm.range" icon="icon-ip" :modes="['subnet','range']" default-mode="subnet"></hite-ip-range>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="ipDesignVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIpDesign">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./ipDesignDetail.js">

</script>

<style lang="scss" scoped>
  .ipDesignDetail-container {

    .ips-wrapper {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      overflow: auto;
      .native-input {
        flex: 1;
        min-width: 30px;
      }
      .dot {
        display: inline-block;
        width: 2px;
        height: 32px;
        line-height: 30px;
        margin-left: 6px;
        margin-right: 6px;
        color: var(--input__inner-color);
        text-align: center;
        &.split {
          width: 6px;
          margin-left: 4px;
          margin-right: 4px;
        }
      }
    }
  }
</style>