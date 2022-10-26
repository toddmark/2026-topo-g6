let fixed = 2;
let appoint = ''
Array.prototype.unitTransfer = function(fix = 2, appo = '') { // 第一个参数是小数点位数   第二个参数是指定单位
    if(fix != null){
      fixed = fix
    }
    appoint = appo;
    let arr = [];
    if (this.length !== 2) return;

    if (this[1] === 'K') {
        this[1] = 'KB'
    } else if (this[1] === 'M') {
        this[1] = 'MB'
    } else if (this[1] === 'G') {
        this[1] = 'GB'
    } else if (this[1] === 'T') {
        this[1] = 'TB'
    } else if (this[1] === 'P') {
        this[1] = 'PB'
    }

    const byte = ['B','KB','MB','GB','TB','PB']
    const byteSecond = ['B/s','KB/s','MB/s','GB/s','TB/s']
    const bitSecond = ['b/s','Kb/s','Mb/s','Gb/s','Tb/s']
    const time = ['s','ms']
    if (byte.includes(this[1])) { // 字节单位逻辑
        arr = turnByte(this);
    } else if (byteSecond.includes(this[1])) { // 字节/s单位逻辑
        arr = turnByteSecond(this);
    } else if (bitSecond.includes(this[1])) { // 位/s单位逻辑
      arr = turnBitSecond(this);
    } else if (time.includes(this[1])) { // 时间单位逻辑 秒/毫秒
        arr = turnTime(this);
    } else {
        arr = this;
    }
    return arr;
}

function turnByte([num, unit]) {
    if (unit === 'KB') {
        num = num * 1024
    } else if (unit === 'MB') {
        num = num * 1024 * 1024
    } else if (unit === 'GB') {
        num = num * 1024 * 1024 * 1024
    } else if (unit === 'TB') {
        num = num * 1024 * 1024 * 1024 * 1024
    } else if (unit === 'PB') {
        num = num * 1024 * 1024 * 1024 * 1024 * 1024
    }
    if (!appoint) {
        const range = [
            {
                num: [0, 1024],
                unit: 'B'
            },
            {
                num: [1024, 1024 * 1024],
                unit: 'KB'
            },
            {
                num: [1024 * 1024, 1024 * 1024 * 1024],
                unit: 'MB'
            },
            {
                num: [1024 * 1024 * 1024, 1024 * 1024 * 1024 * 1024],
                unit: 'GB'
            },
            {
                num: [1024 * 1024 * 1024 * 1024, 1024 * 1024 * 1024 * 1024 * 1024],
                unit: 'TB'
            },
            {
                num: [1024 * 1024 * 1024 * 1024 * 1024, 1024 * 1024 * 1024 * 1024 * 1024 * 1024],
                unit: 'PB'
            }
        ]
        range.forEach(x => {
            if (num >= x.num[0] && num < x.num[1]) {
                unit = x.unit;

                if (unit === 'KB')  {
                    num = num / 1024
                } else if (unit === 'MB') {
                    num = num / 1024 / 1024
                } else if (unit === 'GB') {
                    num = num / 1024 / 1024 / 1024
                } else if (unit === 'TB') {
                    num = num / 1024 / 1024 / 1024 / 1024
                } else if (unit === 'PB') {
                    num = num / 1024 / 1024 / 1024 / 1024 / 1024
                }
            }
        })
    }
    if (appoint) {
        unit = appoint;
        if (appoint === 'KB') {
            num = num / 1024
        } else if (appoint === 'MB') {
            num = num / 1024 / 1024
        } else if (appoint === 'GB') {
            num = num / 1024 / 1024 / 1024
        } else if (appoint === 'TB') {
            num = num / 1024 / 1024 / 1024 / 1024
        } else if (appoint === 'PB') {
            num = num / 1024 / 1024 / 1024 / 1024 / 1024
        }
    }
    num = unit === 'B' ? num : Number(num.toFixed(fixed)) ? num.toFixed(fixed) : num;
    return [num, unit];
}

function turnBitSecond([num, unit]) {
  if (unit === 'Kb/s') {
    num = num * 1000
  } else if (unit === 'Mb/s') {
    num = num * 1000 * 1000
  } else if (unit === 'Gb/s') {
    num = num * 1000 * 1000 * 1000
  } else if (unit === 'Tb/s') {
    num = num * 1000 * 1000 * 1000 * 1000
  }
  if (!appoint) {
    const range = [
      {
        num: [0, 1000],
        unit: 'b/s'
      },
      {
        num: [1000, 1000 * 1000],
        unit: 'Kb/s'
      },
      {
        num: [1000 * 1000, 1000 * 1000 * 1000],
        unit: 'Mb/s'
      },
      {
        num: [1000 * 1000 * 1000, 1000 * 1000 * 1000 * 1000],
        unit: 'Gb/s'
      },
      {
        num: [1000 * 1000 * 1000 * 1000, 1000 * 1000 * 1000 * 1000 * 1000],
        unit: 'Tb/s'
      }
    ]
    range.forEach(x => {
      if (num >= x.num[0] && num < x.num[1]) {
        unit = x.unit;

        if (unit === 'Kb/s')  {
          num = num / 1000
        } else if (unit === 'Mb/s') {
          num = num / 1000 / 1000
        } else if (unit === 'Gb/s') {
          num = num / 1000 / 1000 / 1000
        } else if (unit === 'Tb/s') {
          num = num / 1000 / 1000 / 1000 / 1000
        }
      }
    })
  }

  if (appoint) {
    unit = appoint;
    if (appoint === 'Kb/s') {
      num = num / 1000
    } else if (appoint === 'Mb/s') {
      num = num / 1000 / 1000
    } else if (appoint === 'Gb/s') {
      num = num / 1000 / 1000 / 1000
    } else if (appoint === 'Tb/s') {
      num = num / 1000 / 1000 / 1000 / 1000
    }
  }
  num = unit === 'b/s' ? num : Number(num.toFixed(fixed)) ? num.toFixed(fixed) : num;
  return [num, unit];
}

function turnByteSecond([num, unit]) {
    if (unit === 'KB/s') {
        num = num * 1024
    } else if (unit === 'MB/s') {
        num = num * 1024 * 1024
    } else if (unit === 'GB/s') {
        num = num * 1024 * 1024 * 1024
    } else if (unit === 'TB/s') {
        num = num * 1024 * 1024 * 1024 * 1024
    }
    if (!appoint) {
        const range = [
            {
                num: [0, 1024],
                unit: 'B/s'
            },
            {
                num: [1024, 1024 * 1024],
                unit: 'KB/s'
            },
            {
                num: [1024 * 1024, 1024 * 1024 * 1024],
                unit: 'MB/s'
            },
            {
                num: [1024 * 1024 * 1024, 1024 * 1024 * 1024 * 1024],
                unit: 'GB/s'
            },
            {
                num: [1024 * 1024 * 1024 * 1024, 1024 * 1024 * 1024 * 1024 * 1024],
                unit: 'TB/s'
            }
        ]
        range.forEach(x => {
            if (num >= x.num[0] && num < x.num[1]) {
                unit = x.unit;

                if (unit === 'KB/s')  {
                    num = num / 1024
                } else if (unit === 'MB/s') {
                    num = num / 1024 / 1024
                } else if (unit === 'GB/s') {
                    num = num / 1024 / 1024 / 1024
                } else if (unit === 'TB/s') {
                    num = num / 1024 / 1024 / 1024 / 1024
                }
            }
        })
    }

    if (appoint) {
        unit = appoint;
        if (appoint === 'KB/s') {
            num = num / 1024
        } else if (appoint === 'MB/s') {
            num = num / 1024 / 1024
        } else if (appoint === 'GB/s') {
            num = num / 1024 / 1024 / 1024
        } else if (appoint === 'TB/s') {
            num = num / 1024 / 1024 / 1024 / 1024
        }
    }
    num = unit === 'B/S' ? num : Number(num.toFixed(fixed)) ? num.toFixed(fixed) : num;
    return [num, unit];
}

function turnTime([num, unit]) {
    if (unit === 's') {
        num = num * 1000
    }
    if (!appoint) {
        const range = [
            {
                num: [0, 1000],
                unit: 'ms'
            },
            {
                num: [1000, 1000 * 100000000000],
                unit: 's'
            }
        ]
        range.forEach(x => {
            if (num >= x.num[0] && num < x.num[1]) {
                unit = x.unit;

                if (unit === 's')  {
                    num = num / 1000
                }
            }
        })
    }
    if (appoint) {
        unit = appoint;
        if (appoint === 's') {
            num = num / 1000
        }
    }
    num = unit === 'ms' ? num : Number(num.toFixed(fixed)) ? num.toFixed(fixed) : num;
    return [num, unit];
}
