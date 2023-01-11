const mockAbout = require('./about.json');


module.exports = [
  {
    url: '/sso/api/about',
    type: 'get',
    response: c => {
        return mockAbout;
    }
  }
]
