<template>
    <span>
        <el-row :span="24" :gutter="30" v-for="(item) in options" style="height: 60px" :key="item.value">
            <el-col :span="6">
                <el-checkbox v-model="set[item.value]" :disabled="true">{{ item.label
                }}</el-checkbox>
            </el-col>
            <el-col :span="10" v-if="set[item.value]">
                <credential-select v-model="data[item.value].credential" :protocol="item.value"
                    @select="onSelect"></credential-select>
            </el-col>
            <el-col :span="4" v-if="set[item.value]">
                <span>
                    <el-alert type="danger" v-if="data[item.value].status === -1" :closable="false">失败</el-alert>
                    <el-alert type="success" v-if="data[item.value].status === 1" :closable="false">成功</el-alert>
                    <el-alert type="info" v-if="data[item.value].status === 0" :closable="false">未知</el-alert>
                </span>
            </el-col>
            <el-col :span="4" v-if="set[item.value]">
                <hite-button v-if="data[item.value].status !== 1" icon="el-icon-link" @click="openTest(data[item.value])"></hite-button>
            </el-col>
        </el-row>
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
    </span>
</template>

<script src="./credential.js"></script>
