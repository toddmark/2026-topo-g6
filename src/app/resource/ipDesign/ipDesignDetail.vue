<template>
  <div class="container ipDesignDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" permission="monitor:componentType:edit" @click="createIP" v-if="form.name!== 'Component'">IP规划</hite-button>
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
          <hite-collapse v-model="activeNames">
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
                      <hite-enum v-model="form.portStatus" enum="port_connect_status" :class="form.portStatus === '1'? 'green-column': 'gray-column'" disabled></hite-enum>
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
                      <hite-input v-model="form.connectedTo.resourceName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="IP">
                      <hite-input v-model="form.connectedTo.ip" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口">
                      <hite-input v-model="form.connectedTo.portName" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口状态">                    
                      <hite-enum v-model="form.connectedTo.portStatus" enum="port_connect_status" :class="form.connectedTo.portStatus === '1'? 'green-column': 'gray-column'" disabled></hite-enum>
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
        label-width="100px"
        ref="form2"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="IP范围" prop="ipRangeStart">
              <div class="ips-wrapper">
                <el-input-number v-model="ip1" ref="ip1" @keyup.native="e => focusValid(e, 1)" :min="1" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip2" ref="ip2" @keyup.native="e => focusValid(e, 2)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip3" ref="ip3" @keyup.native="e => focusValid(e, 3)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">.</span>
                <el-input-number v-model="ip4" ref="ip4" @keyup.native="e => focusValid(e, 4)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
                <span class="dot">/</span>
                <el-input-number v-model="ip5" ref="ip5" @keyup.native="e => focusValid(e, 5)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
              </div>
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
    .avater-col {
      // position: relative;
    }
    .avater {
      display: flex;
      //align-items: center;
    }
    .avater-img {
      width: 80px;
      height: 80px;
      border: 1px solid #495778;
      border-radius: 8px;
      background: #222631;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
    }
    .avater-word {
      margin-left: 10px;
      padding: 2px;
      display: flex;
      color: #A8A8A8;
    }
    .avater-noImg {
      width: 80px;
      height: 80px;
      border: 1px dashed #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }

    .ips-wrapper {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .ip-input {
        width: 30px;
        height: 32px;
        background: #21242C;
        border: 1px solid #495778;
        color: #fff;
        outline-style: none;
        border-radius: 4px;
        ::v-deep {
          .el-input {
            height: 100%;
            .el-input__inner {
              padding-left: 4px;
              padding-right: 4px;
              font-size: 12px;
              border: 0 none;
              height: 100%;
            }
          }
        }
      }
      .dot {
        width: 8px;
        height: 32px;
        line-height: 32px;
        color: #495778;
        text-align: center;
      }
    }
  }
</style>