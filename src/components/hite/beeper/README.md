# hite-beeper控件

## 功能和职责
* 页面定时器和websocket消息监听使用

## props

* id: "1111"              -- id, 不传的话会默认生成一个
* type: "websocket",      -- 类型， 目前支持websocket 和 timer（自动刷新）, 默认为websocket
* topics: ["form-add"],   -- websocket监听的topics, 可支持多个，当只有一个时，也可写成 topics:"form-add"
                            仅在type 为 websocket时生效 
* timeout: 60,            -- 自动刷新间隔，单位秒
* onActivated:  true      -- 仅在页面activated 时刷新，默认true，两种类型都会生效

## events
* beep: 触发回调 回调参数: data，类型 {}
        type 为 timer时，data格式 {timer: 1}, 数值为timer触发的次数统计
        当type 为 websocket时，data 包括此次消息中所有有关的topic信息，比如 {"form-add": [{name:"aa"}, {name:"bb"}], "object_create": ["xx", "yy"]}
