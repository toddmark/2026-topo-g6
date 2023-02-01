const mockAbout = require('./about.json');


module.exports = [
  {
    url: '/sso/api/system/about',
    type: 'get',
    response: c => {
        return mockAbout;
    }
  }
]
