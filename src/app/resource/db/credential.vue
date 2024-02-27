<template>
    <div>
    <el-alert :type="getStatus(item)" :closable="false" v-for="(item) in options" :key="item.value" style="margin-top: 5px;">
        <el-row :span="24" :gutter="30" style="height: 22px;">
            <el-col :span="6" style="min-width: 180px;"><el-checkbox v-model="set[item.value]" :disabled="true">{{ item.label }}</el-checkbox></el-col>
            <el-col :span="10"  style="min-width: 280px;">
                <credential-select v-model="data[item.value].credential" :protocol="item.value" style="height: 25px; margin-top: -8px;"
                    @select="onSelect"></credential-select>
            </el-col>
            <el-col :span="3" v-if="set[item.value]">
                <span v-if="data[item.value].status === -1">断开</span>
                    <span v-if="data[item.value].status === 1">连接</span>
                    <span v-if="data[item.value].status === 0">未知</span>
                <!-- <span>
                    <el-alert type="danger" v-if="data[item.value].status === -1" :closable="false">断开</el-alert>
                    <el-alert type="success" v-if="data[item.value].status === 1" :closable="false">连接</el-alert>
                    <el-alert type="info" v-if="data[item.value].status === 0" :closable="false">未知</el-alert>
                </span> -->
            </el-col>
            <el-col :span="1" v-if="data[item.value]">
                <hite-button v-if="data[item.value].status === 0" icon="el-icon-link" @click="openTest(data[item.value])" style="height: 25px; margin-top: -8px;"></hite-button>
            </el-col>
        </el-row>
    </el-alert>
        <hite-dialog title="测试连接" :visible.sync="test.visible" width="300px" height="40%" @close="closeReconnect">
            <div class="dialog-content">
                <el-alert type="info" v-if="test.result === 0" :closable="false">重试中</el-alert>
                <el-alert type="danger" v-if="test.result === -1" :closable="false">失败 {{ test.message }}</el-alert>
                <el-alert type="success" v-if="test.result === 1" :closable="false">成功</el-alert>
            </div>
            <div slot="footer" class="dialog-footer">
                <hite-button type="default" @click="closeReconnect">取消</hite-button>
                <hite-button :disabled="test.result != 1" @click="confirmReconnect">确认</hite-button>
            </div>
        </hite-dialog>
    </div>
</template>

<script src="./credential.js"></script>
