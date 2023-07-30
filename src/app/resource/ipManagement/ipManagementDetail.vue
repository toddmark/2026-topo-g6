<template>
  <div class="container ipManagementDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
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
                      <hite-input v-model="form.connectedTo.resourceName" readonly v-if="form.connectedTo != null"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="IP">
                      <hite-input v-model="form.connectedTo.ip" readonly v-if="form.connectedTo != null"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口">
                      <hite-input v-model="form.connectedTo.portName" readonly v-if="form.connectedTo != null"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口状态">                    
                      <hite-enum v-model="form.connectedTo.portStatus" enum="port_connect_status" :class="form.connectedTo.portStatus === '1'? 'green-column': 'gray-column'" disabled v-if="form.connectedTo != null"></hite-enum>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./ipManagementDetail.js">

</script>

<style lang="scss" scoped>
  .ipManagementDetail-container {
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
  }
</style>