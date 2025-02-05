export const reportLevelColor = {
  HIGH: {
    bdColor: '#F84040',
    bgColor: '#FEF0F0',
    color: '#E52626'
  },
  MED: {
    bdColor: '#FF8A00',
    bgColor: '#FFF6EB',
    color: '#FF8A00 '
  },
  LOW: {
    bdColor: '#39ADFF',
    bgColor: '#EFF8FF',
    color: '#39ADFF '
  },
  NONE: {
    bdColor: '#339F28',
    bgColor: '#EFF7EE',
    color: '#34982A '
  }
}

export const getLevelColor = (level) => {
  return reportLevelColor[level].color
}