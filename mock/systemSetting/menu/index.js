// const mockMenuTree = require('./menuTree.json');
// const mockMenuInfo = require('./menuInfo.json');

// module.exports = [
//   {
//     url: '/ops/api/system/saveSysMenu',
//     type: 'post',
//     response: c => {
//       return {
//         status: 200,
//       }
//     }
//   },
//   {
//     url: '/ops/api/system/sysMenutree',
//     type: 'get',
//     response: c => {
//       // return {
//       //   status: 200,
//         return mockMenuTree;
//       // }
//     }
//   },
//   {
//     url: '/ops/api/system/saveSysMenuTree',
//     type: 'post',
//     response: c => {
//       return {
//         status: 200,
//       }
//     }
//   },
//   {
//     url: '/ops/api/system/sysMenuinfo',
//     type: 'get',
//     response: c => {
//       const { identify }= c.query
//       let menuI = null
//       for(let i = 0; i < mockMenuInfo.length; i++) {
//         if(identify == mockMenuInfo[i].identify) {
//           menuI = mockMenuInfo[i]
//           break
//         }
//       }
//       return {
//         status: 200,
//         data: menuI
//       }
//     }
//   },
//   {
//     url: '/ops/api/system/deleteSysMenu',
//     type: 'get',
//     response: c => {
//       if(['11', '12', '122'].includes(c.query.id)) {
//         return {
//           status: 100,
//           message: '此菜单不能删除'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   }
  
// ]
