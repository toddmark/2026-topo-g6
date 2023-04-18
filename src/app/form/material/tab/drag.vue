<template>
    <el-row :gutter="20" style="background: #e5e9f2; min-height: 50px; padding-right: 15px">
        <draggable v-model="element.children" :options="designerOptions" @choose="onChoose">
            <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 50px;">
                <drag-pad v-for="(child, index) in element.children" :key="child.name" v-model="value" :element="child"
                    :form="form" @select="onSelect" @delete="() => { onDelete(index); }">
                </drag-pad>
            </transition-group>
        </draggable>
    </el-row>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
    mixins: [mixins, dragMixins],
    components: { draggable, dragPad },
    props: {
        value: {},
        element: {
            required: false
        },
        form: {
            required: false,
        },
    },
    data() {
        return {
        };
    },
    watch: {
    },
    methods: {
        onDelete(index){
            this.element.children.splice(index, 1);
        }
    },
    computed: {
    }
}
</script>