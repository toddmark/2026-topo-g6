// const mockRole = require('./role.json');
// const mockRoleEdit = require('./roleEdit.json');
// const mockSearch = require('./roleSearch.json');
// module.exports = [

//   {
//     url: '/sso/api/system/role',
//     type: 'get',
//     response: c => {
//       let { currentPage, pageSize } = c.query
//       currentPage = Number.parseInt(currentPage)
//       pageSize = Number.parseInt(pageSize)
//           const ps = mockRole.data
//           const result = ps.slice((currentPage-1)*pageSize, currentPage*pageSize)
//           return {
//             status: 200,
//             data: {
//               currentPage: 1,
//               pageSize: 10,
//               total: ps.length,
//               list: result
//             }
//           }
//     }
//   },



//   {
//     url: '/sso/api/system/addRole',
//     type: 'post',
//     response: c => {
//       if(!c.body) {
//         return {
//           status: 100,
//           message: '添加时此role重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/editRole',
//     type: 'post',
//     response: c => {
//       if(!c.body) {
//         return {
//           status: 100,
//           message: '编辑时此role重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/deleteRole',
//     type: 'post',
//     response: c => {
//       //console.log("c.body")
//       //console.log(c.body)
//         if(!c.body) {
//         return {
//           status: 100,
//           message: '此role不能删除'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/queryRoleById',
//     type: 'get',
//     response: c => {
//       const { id }= c.query
//       let roleQuery = null
//       for(let i = 0; i < mockRoleEdit.data.length; i++) {
//         if(id == mockRoleEdit.data[i].id) {
//           roleQuery = mockRoleEdit.data[i]
//           break
//         }
//       }
//       //orgI是与前台传过来的id对应的那个json
//       return {
//         status: 200,
//         data: roleQuery
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/searchRole',
//     type: 'get',
//     response: c => {
//       //console.log("mockSearch")
//       //console.log(c)
//         return {
//         status: 200,
//         data: {
//           currentPage: 1,
//           pageSize: 10,
//           list: mockSearch.data,
//           total: mockSearch.data.length
//         }
//       }
//     }
//   }
//   // {
//   //   url: '/sso/api/system/queryAccountByRoleId',
//   //   type: 'get',
//   //   response: c => {
//   //     return mockRoleEdit
//   //   }
//   // }

//   // {
//   //   url: '/sso/api/queryRoleByMultId',
//   //   type: 'get',
//   //   response: c => {
//   //     let roleId= c.body
//   //     let roleQuery = []
//   //     for(let j = 0; j < roleId.length; j++){
//   //       for(let i = 0; i < mockRole.data.length; i++) {
//   //         if(roleId[j] == mockRole.data[i].id) {
//   //           roleQuery.push(mockRole.data[i])
//   //           break
//   //         }
//   //       }
//   //     }
//   //     return {
//   //       status: 200,
//   //       data: roleQuery
//   //     }
//   //   }
//   // },
//   //roleAccount是部分的account，这里无论给什么roleID固定返回它

// ]
