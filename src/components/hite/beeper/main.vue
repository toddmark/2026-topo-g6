<template>
    <div v-show="false"></div>
</template>

<script>
import websocket from "@/utils/websocket.js";
import { createUniqueString } from "@/utils/index.js";

export default {
    name: 'HiteBeeper',
    model:{
        event: ["beep"],
    },
    props: {
        id: {
            required: false,
        },
        type:{
            type: String,
            required: false,
            default: "websocket"
        },
        topics: {
          required: false
        },
        onActivated: {
            required: false,
            default: true
        },
        timeout: {
            type: Number,
            required: false
        },
    },
    data() {
        let identify = (this.id != null && this.id != "")? this.id: createUniqueString();
        return {
            bType: this.type,
            identify: "'" + identify + "'",
            tps: null,
            timer: null,
            ticks: 0,
            cache: this.onActivated,
            insight: true,
            store: {}
        };
    },
    created() {
        let tmp = [];
        if(this.bType == "websocket"){
            if(this.topics != null && this.topics != ""){
                if (Array.isArray(this.topics)) {
                    tmp = this.topics;
                } else {
                    tmp = [this.topics];
                }
            }
            this.tps = tmp;
            debugger;

            websocket.subscribe(this.tps, this.identify, this.onMessage)
        }else if(this.bType == "timer"){
            if(this.timeout >= 1){
                this.timer = setInterval(() => {
                    this.ticks ++;
                    this.add({"timer": this.ticks});
                }, this.timeout * 1000);
            }
        }
    },
    activated(){
        this.insight = true;
        this.beeping();
    },
    deactivated(){
        this.insight = false;
    },
    beforeDestroy() {
        websocket.unSubscribe(this.identify);
        if(this.timer != null){
            clearInterval(this.timer);
        }
    },
    watch: {
        topics: {
            handler: function(val){
                if(this.bType == "websocket"){
                    let tmp = [];
                    if(val != null){
                        if (Array.isArray(val)) {
                            tmp = val;
                        } else {
                            tmp = [val];
                        }
                    }
                    this.tps = tmp;
                    websocket.sync(this.tps, this.identify, this.onMessage);
                }
            },
            deep: true,
        }
    },
    computed: {},
    methods: {
        onMessage(msgs){
            this.add(msgs);
        },
        add(data){
            this.store = Object.assign(this.store, data);
            if(this.cache && !this.insight){
            }else{
                this.beeping();
            }
        },
        beeping(){
            if(Object.keys(this.store).length > 0){
                this.$emit("beep", JSON.parse(JSON.stringify(this.store)));
                this.store = {};
            }
        }
    }
};
</script>
