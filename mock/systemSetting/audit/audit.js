// const mockAudit = require('./audit.json');
// const mockSearch = require('./auditSearch.json');

// module.exports = [
//   {
//     url: '/sso/api/system/audit',
//     type: 'get',
//     response: c => {
//       let { currentPage, pageSize } = c.query
//       currentPage = Number.parseInt(currentPage)
//       pageSize = Number.parseInt(pageSize)
//           const ps = mockAudit.data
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
//     url: '/sso/api/system/searchAudit',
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
