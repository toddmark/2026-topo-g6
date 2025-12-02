<template>
  <div class="container accountAdd-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="accountBack">返回</hite-button>
        <hite-button @click="saveAccount">保存</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            label-width="100px"
            :rules="rules"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="账户" prop="name">
                      <hite-input
                        v-model="form.name"
                        maxlength="20"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="密码" prop="password">
                      <hite-input-password
                        v-model="form.password"
                        placeholder="请输入"
                        :maxlength="255"
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="密码过期时间" prop="pwdExpired">
                      <div class="time">
                        <hite-date-picker
                          v-model="form.pwdExpired"
                          :picker-options="timePickerOptions"
                          type="datetime"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="timestamp"
                          default-time="23:59:59"
                          :placeholder="'请选择时间'"
                          class="pwd-exp-time-picker"
                          now-btn-hidden
                        >
                        </hite-date-picker>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="手机号" prop="mobile">
                      <hite-input
                        v-model="form.mobile"
                        placeholder="请输入"
                        maxlength="11"
                        name="mobile"
                        type="text"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        :enum="'sso_account_status'"
                        :disabled="true"
                        placeholder="正常"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="人员" prop="userName">
                      <hite-reference
                        :items="userItems"
                        paramKey="userId"
                        paramLabel="userName"
                        @closeItem="closePerson"
                        @clickItem="clickPerson"
                        placeholder="请选择"
                      >
                        <div
                          class="append-icon"
                          @click="dialogPersonVisible = true"
                        >
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-reference>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="邮箱" prop="email">
                      <hite-input
                        v-model="form.email"
                        maxlength="100"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="绑定IP" prop="bindIpAddress">
                      <hite-ip-address v-model="form.bindIpAddress" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        :rows="3"
                        placeholder="请输入
                    "
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="角色信息" name="2">
              <main class="content">
                <hite-form-item label="角色" prop="tableRoleSelected">
                  <el-checkbox-group v-model="form.tableRoleSelected" />
                  <div class="main-table-container">
                    <div class="a-wrapper">
                      <a
                        @click="dialogRoleVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="roleDelAll"
                        style="margin-left: 6px; color: #39adff"
                      >
                        <span style="margin-left: 4px">删除</span></a
                      >
                    </div>
                    <hite-static-table
                      ref="tableSelected"
                      :value="
                        form.tableRoleSelected.slice(
                          (currentPageSelected - 1) * pageSizeSelected,
                          currentPageSelected * pageSizeSelected
                        )
                      "
                      :config="tableConfigSelected"
                    >
                      <template v-slot:row="data">
                        <span v-if="data.column.name === 'type'">
                          <span v-if="data.row.type === 'custom'">自定义</span>
                          <span v-if="data.row.type === 'ipRange'">网段限定</span>
                          <span v-if="data.row.type === 'resource'">资源限定</span>
                        </span>
                      </template>
                    </hite-static-table>
                    <div class="pagination" v-show="form.tableRoleSelected.length / pageSizeSelected > 1">
                      <el-pagination
                        @size-change="handleSizeChangeSelected"
                        @current-change="handleCurrentChangeSelected"
                        :current-page="currentPageSelected"
                        :page-sizes="pageSizesSelected"
                        :page-size="pageSizeSelected"
                        layout="total, sizes, prev, pager, next, jumper"
                        :total="totalCountSelected"
                        popper-class="select_bottom"
                      >
                      </el-pagination>
                    </div>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>

    <hite-dialog
      destroy-on-close
      title="角色"
      :visible.sync="dialogRoleVisible"
      height="80%"
      @close="dialogRoleVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogRoleVisible"
            ref="tableAll"
            v-model="tableConfigAll"
            :page="pageAll"
            @load="loadPageAll"
          >
            <template v-slot:row="data">
              <span v-if="data.column.name === 'type'">
                <span v-if="data.row.type === 'custom'">自定义</span>
                <span v-if="data.row.type === 'ipRange'">网段限定</span>
                <span v-if="data.row.type === 'resource'">资源限定</span>
              </span>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="人员"
      :visible.sync="dialogPersonVisible"
      height="80%"
      @close="dialogPersonVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogPersonVisible"
            ref="tablePerson"
            v-model="tableConfigPerson"
            :page="pagePerson"
            @load="loadPagePerson"
          >
            <template v-slot:row="data">
              <hite-org-nav
                v-if="data.column.name =='departmentId'"
                :orgId="data.row.departmentId"
                >
              </hite-org-nav>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogPersonVisible = false">取消</hite-button>
        <hite-button @click="choosePerson">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="微信扫码绑定账号"
      :visible.sync="dialogQRCodeVisible"
      @close="dialogQRCodeVisible = false"
      class="weixin"
    >
      <div class="QRCode">
        <el-image
          style="
            width: 156px;
            height: 156px;
            text-align: center;
            margin-top: 23px;
          "
          :src="require('@/icons/img/海得二维码(cwt测试用).png')"
          title="点击查看图片"
        />
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./accountAdd.js">
</script>

<style lang="scss">
.accountAdd-container {
  .QRCode {
    height: 200px;
    width: 200px;
    background: white;
    display: inline-block;
    border-radius: 8px 8px 8px 8px;
  }
}
</style>

<style lang="scss" scoped>
.time {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  .pwd-exp-time-picker {
    flex: 1;
  }
  ::v-deep {
    .el-input__prefix {
      line-height: 32px;
    }
    .el-date-editor.el-input {
      width: 100%;
    }
  }
  .separator {
    color: var(--basic-font-color);
    padding-left: 2px;
    padding-right: 2px;
  }
}
</style>
