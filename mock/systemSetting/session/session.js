// const mockSession = require('./session.json');
// const mockSearch = require('./sessionSearch.json');

// module.exports = [
//   {
//     url: '/sso/api/system/session',
//     type: 'get',
//     response: c => {
//       let { currentPage, pageSize } = c.query
//       currentPage = Number.parseInt(currentPage)
//       pageSize = Number.parseInt(pageSize)
//           const ps = mockSession.data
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
//     url: '/sso/api/system/deleteSession',
//     type: 'post',
//     response: c => {
//         if(!c.body) {
//         return {
//           status: 100,
//           message: '此session不能删除'
//         }
//       } else {
//         return {
//           status: 200
//         }
//       }
//     }
//   },
//   {
//     url: '/sso/api/system/searchSession',
//     type: 'get',
//     response: c => {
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
