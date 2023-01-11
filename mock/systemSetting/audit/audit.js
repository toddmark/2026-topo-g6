const mockAudit = require('./audit.json');


module.exports = [
  {
    url: '/sso/api/audit',
    type: 'get',
    response: c => {
        return mockAudit;
    }
  }
]
