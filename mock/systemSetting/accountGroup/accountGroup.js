// const mockAccountGroup = require('./accountGroup.json');
// const mockAccountGroupEdit = require('./accountGroupEdit.json');
// const mockSearch = require('./accountGroupSearch.json');
// module.exports = [
//   {
//     url: '/sso/api/system/accountGroup',
//     type: 'get',
//     response: c => {
//       let { currentPage, pageSize } = c.query
//       currentPage = Number.parseInt(currentPage)
//       pageSize = Number.parseInt(pageSize)
//           const ps = mockAccountGroup.data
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
//     url: '/sso/api/system/addAccountGroup',
//     type: 'post',
//     response: c => {
//       if(!c.body) {
//         return {
//           status: 100,
//           message: '添加时此accountGroup重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/editAccountGroup',
//     type: 'post',
//     response: c => {
//       if(!c.body) {
//         return {
//           status: 100,
//           message: '编辑时此accountGroup重复了'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/deleteAccountGroup',
//     type: 'post',
//     response: c => {
//         if(!c.body) {
//         return {
//           status: 100,
//           message: '此accountGroup不能删除'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/queryAccountGroupById',
//     type: 'get',
//     response: c => {
//       const { id }= c.query
//       let accountGroupQuery = null
//       for(let i = 0; i < mockAccountGroupEdit.data.length; i++) {
//         if(id == mockAccountGroupEdit.data[i].id) {
//           accountGroupQuery = mockAccountGroupEdit.data[i]
//           //console.log("传过啥")
//           //console.log(accountGroupQuery)
//           break
//         }
//       }
//       return {
//         status: 200,
//         data: accountGroupQuery
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/searchAccountGroup',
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





// ]
