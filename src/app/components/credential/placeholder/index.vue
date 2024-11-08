<template>
  <hite-form
    :model="form"
    :rules="rules"
    :disabled="ifDetailMode"
    label-position="right"
    label-width="120px"
    ref="form"
    class="content-form"
  >
    <hite-collapse>
      <hite-collapse-item title="基本信息" name="1">
        <main class="content">
          <hite-row>
            <hite-col :span="12" key="name">
              <hite-form-item label="凭据标识" prop="name">
                <hite-input
                  v-model="form.name"
                  :placeholder="inputPlaceholder"
                  maxlength="20"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="flag">
              <hite-form-item label="标记" prop="flag">
                <hite-select
                  v-model="form.flag"
                  enum="system_flag"
                  :disabled="true"
                  placeholder="自定义"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="protocol">
              <hite-form-item label="协议类型" prop="protocol">
                <hite-select
                  v-model="form.protocol"
                  enum="monitor_credential_protocol"
                  @change="protocolChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24" key="description">
              <hite-form-item label="描述" prop="description">
                <hite-input
                  v-model="form.description"
                  type="textarea"
                  :rows="3"
                  :placeholder="inputPlaceholder"
                  maxlength="255"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </main>
      </hite-collapse-item>
      <hite-collapse-item title="资源范围" name="2">
        <main class="content">
          <hite-row>
            <hite-col :span="12" key="resourceClass">
              <hite-form-item label="资源类型" prop="resourceClass">
                <resource-meta
                  v-model="form.resourceClass"
                  :root="resourceMetaRoot"
                  :placeholder="selectPlaceholder"
                  ignore="Link,Subnet,device"
                ></resource-meta>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24" key="conditions">
              <hite-form-item label="IP范围">
                <hite-ip-range
                  v-model="form.conditions"
                  :multiple="true"
                  :disabled="ifDetailMode"
                ></hite-ip-range>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </main>
      </hite-collapse-item>
    </hite-collapse>
  </hite-form>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
