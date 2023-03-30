<template>
    <div v-show="false"></div>
</template>

<script>
import websocket from "@/utils/websocket.js";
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
        app: {
            type: String,
            required: false
        },
        topics: {
          required: false
        },
        timeout: {
            type: Number,
            required: false
        },
    },
    data() {
        let identify = (this.id != null && this.id != "")? this.id:new Date().getTime();
        return {
            bType: this.type,
            identify: identify,
            tps: null,
            timer: null,
            tick: 0,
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
            websocket.subscribe(this.app, this.tps, this.identify, this.onMessage)
        }else if(this.bType == "timer"){
            this.timer = setInterval(() => {
                this.$emit("beep", this.tick, "timer");
                this.tick ++;
            }, this.timeout * 1000);
        }
    },
    beforeDestroy() {
        websocket.unSubscribe(this.identify);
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
                    websocket.sync(this.app, this.tps, this.identify, this.onMessage);
                }
            },
            deep: true,
        }
    },
    computed: {},
    methods: {
        onMessage(data){
            this.$emit("beep", data, this.tps);
        },
    }
};
</script>

