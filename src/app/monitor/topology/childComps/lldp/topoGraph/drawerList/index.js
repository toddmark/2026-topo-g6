export default {
  name: "DrawerList",
  data() {
    return {
      // Mock数据
      tableData: [
        {
          id: 1,
          checked: false,
          startResource: "交换机-A",
          startIp: "192.168.1.100",
          startModel: "S5700",
          startMac: "00:11:22:33:44:55",
          startOldPort: "GigabitEthernet0/0/1",
          startNewPort: "GigabitEthernet0/0/2",
          endResource: "服务器-A",
          endIp: "192.168.1.101",
          endModel: "DELL R740",
          endMac: "AA:BB:CC:DD:EE:FF",
          endOldPort: "eth0",
          endNewPort: "eth1"
        },
        {
          id: 2,
          checked: false,
          startResource: "交换机-B",
          startIp: "192.168.1.200",
          startModel: "S6700",
          startMac: "11:22:33:44:55:66",
          startOldPort: "GigabitEthernet0/0/10",
          startNewPort: "GigabitEthernet0/0/11",
          endResource: "交换机-C",
          endIp: "192.168.1.201",
          endModel: "S5700",
          endMac: "BB:CC:DD:EE:FF:00",
          endOldPort: "GigabitEthernet0/0/20",
          endNewPort: "GigabitEthernet0/0/21"
        },
        {
          id: 3,
          checked: false,
          startResource: "路由器-A",
          startIp: "10.0.0.1",
          startModel: "AR6509",
          startMac: "22:33:44:55:66:77",
          startOldPort: "GigabitEthernet0/0/1",
          startNewPort: "GigabitEthernet0/0/2",
          endResource: "防火墙-A",
          endIp: "10.0.0.2",
          endModel: "USG6000",
          endMac: "CC:DD:EE:FF:00:11",
          endOldPort: "GigabitEthernet1/0/1",
          endNewPort: "GigabitEthernet1/0/2"
        }
      ],
      allChecked: false,
      translateChecked: true,
      infoMode: 'full',
    };
  },
  computed: {
  },
  methods: {
    handleCheckAll(val) {
      this.tableData.forEach(item => {
        item.checked = val;
      });
    },
    handleTranslateCheck(val) {
      this.tableData.forEach(item => {
        item.translateChecked = val;
      });
    }
  }
};
