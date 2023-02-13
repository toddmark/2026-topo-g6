// const mockAccount = require('./account.json');
// const mockAccountEdit = require('./accountEdit.json');
// const mockSearch = require('./accountSearch.json');

// module.exports = [
//   {
//     url: '/sso/api/system/account',
//     type: 'get',
//     response: c => {
//       let { currentPage, pageSize } = c.query
//       //console.log("cwthhh")
//       //console.log(c)      
//       currentPage = Number.parseInt(currentPage)
//       pageSize = Number.parseInt(pageSize)
//       // for(let v of mockAccount.values()) {
//       //   if(v.accountId == accountId) {
//       const ps = mockAccount.data
//       //console.log("2132142143测试：")
//       //console.log(ps)
//       const result = ps.slice((currentPage - 1) * pageSize, currentPage * pageSize)
//       return {
//         status: 200,
//         data: {
//           currentPage: 1,
//           pageSize: 10,
//           total: ps.length,
//           list: result
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/addAccount',
//     type: 'post',
//     response: c => {
//       //if (!c.query.accountObject) {
//       if (!c.body) {
//         return {
//           status: 100,
//           message: '添加时此account重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },

//   {
//     url: '/sso/api/system/editAccount',
//     type: 'post',
//     response: c => {
//       if (!c.body) {
//         return {
//           status: 100,
//           message: '编辑时此account重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/accountStatus',
//     type: 'post',
//     response: c => {
//       if (!c.body) {
//         return {
//           status: 100,
//           message: '改变account状态报错'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/deleteAccount',
//     type: 'post',
//     // 被拦截的id如果是'11', '12', '122'中的就不能删除
//     response: c => {
//       //if(['1', '2'].includes(c.query.id)) {
//       if (!c.body) {
//         return {
//           status: 100,
//           message: '此account不能删除'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/queryAccountById',
//     type: 'get',
//     response: c => {

//         const { id } = c.query
//         let accountQuery = null
//         for (let i = 0; i < mockAccountEdit.data.length; i++) {
//           if (id == mockAccountEdit.data[i].id) {
//             accountQuery = mockAccountEdit.data[i]
//             //console.log("传过去啥")
//             //console.log(accountQuery)
//             break
//           }
//         }
//         //orgI是与前台传过来的id对应的那个json
//         return {
//           status: 200,
//           data: accountQuery
//         }
//       //         //只传过来一个id
//       // if (Array.isArray(c.body)==false) {
//       // } 
//       // //传过来的多个id是放在body里的
//       // else {
//       //   console.log("进来多个")
//       //   console.log(c.body)
//       //   let accountId = c.body
//       //   let accountQuery = []
//       //   for (let j = 0; j < accountId.length; j++) {
//       //     for (let i = 0; i < mockAccount.data.length; i++) {
//       //       if (accountId[j] == mockAccount.data[i].id) {
//       //         accountQuery.push(mockAccount.data[i])
//       //         break
//       //       }
//       //     }
//       //   }
//       //   return {
//       //     status: 200,
//       //     data: accountQuery
//       //   }

//       // }




//     }
//   },
//   {
//     url: '/sso/api/system/searchAccount',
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
//   },
//   {
//     url: '/sso/api/system/resetPassword',
//     type: 'post',
//     response: c => {
//       //console.log("id:")
//       //console.log(c.body)
//       if (!c.body) {
//         return {
//           status: 100,
//           message: '修改密码失败'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   }
//   // {
//   //   url: '/sso/api/queryAccountByMultId',
//   //   type: 'get',
//   //   response: c => {
//   //     let accountId = c.body
//   //     let accountQuery = []
//   //     for (let j = 0; j < accountId.length; j++) {
//   //       for (let i = 0; i < mockAccount.data.length; i++) {
//   //         if (accountId[j] == mockAccount.data[i].id) {
//   //           accountQuery.push(mockAccount.data[i])
//   //           break
//   //         }
//   //       }
//   //     }
//   //     return {
//   //       status: 200,
//   //       data: accountQuery
//   //     }
//   //   }
//   // }
// ]
