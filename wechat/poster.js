const {names} = require('./quiz')
const {portraits} = require('./animalStories')

const width = 1080
const height = 1350
const ink = '#16142a'
const cream = '#fff4df'
const mint = '#83e8c7'
const lavender = '#c5b5ff'
const peach = '#ffbf90'

// Both cards use the same 4 x 4 artwork and scoring as the result view.
function drawPoster(g, sheet, result, duo) {
  const {id, friend, rows, match} = result
  const colour = duo ? mint : [peach, lavender, mint, '#ffafbf'][id % 4]
  const centre = width / 2

  function text(label, x, y, size, max, fill = cream, weight = 'normal', align = 'center') {
    g.fillStyle = fill
    g.textAlign = align
    g.font = weight + ' ' + size + 'px sans-serif'
    const measured = g.measureText(label).width
    if (measured > max) g.font = weight + ' ' + Math.floor(size * max / measured) + 'px sans-serif'
    g.fillText(label, x, y)
  }

  function portrait(which, x, y, radius, edge) {
    const w = sheet.width / 4, h = sheet.height / 4
    g.save()
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.clip()
    g.drawImage(sheet, (which % 4) * w, Math.floor(which / 4) * h, w, h,
      x - radius, y - radius, 2 * radius, 2 * radius)
    g.restore()
    g.strokeStyle = edge
    g.lineWidth = 4
    g.beginPath()
    g.arc(x, y, radius + 9, 0, Math.PI * 2)
    g.stroke()
  }

  function wave(x, y, fill) {
    g.fillStyle = fill
    ;[14, 32, 54, 26, 40, 16].forEach((h,i) => g.fillRect(x + 12 * i, y - h / 2, 6, h))
  }

  g.fillStyle = ink
  g.fillRect(0, 0, width, height)
  wave(66, 87, colour)
  text('MusicLens', 154, 101, 44, 350, cream, 'bold', 'left')
  text(duo ? 'DUET   /   02' : 'Nº ' + String(id + 1).padStart(2, '0') + '   /   16',
    1014, 99, 32, 300, colour, 'bold', 'right')
  g.fillStyle = '#494261'
  g.fillRect(66, 145, 948, 2)
  g.fillRect(66, 1192, 948, 2)

  if (duo) {
    portrait(id, 286, 407, 190, peach)
    portrait(friend, 794, 407, 190, lavender)
    text('×', centre, 428, 60, 68, colour)
    text(names[id][0], 286, 686, 46, 436, peach, 'bold')
    text(names[friend][0], 794, 686, 46, 436, lavender, 'bold')
    text(match + '%', centre, 905, 170, 900, colour, 'bold')
    text('听歌偏好相同率   /   ' + rows.filter(r => r.equal).length + ' 项相同，共 4 项',
      centre, 983, 39, 960)
    const common = rows.filter(r => r.equal).map(r => r.label)
    text(common.length ? '共同偏好   ·   ' + common.join('   ·   ') : '四项都不同，交换一首彼此没听过的歌吧。',
      centre, 1108, 42, 940, cream, 'bold')
  } else {
    portrait(id, centre, 486, 288, colour)
    wave(110, 486, lavender)
    wave(904, 486, peach)
    text(names[id][0], centre, 923, 96, 940, cream, 'bold')
    text(rows.map(r => r.label).join('   ·   '), centre, 1015, 42, 920, colour, 'bold')
    text(portraits[id].spark[0], centre, 1120, 40, 932)
  }
  text(duo ? '我们的双人歌单' : portraits[id].genre[0], 66, 1280, 34, 600, colour, 'bold', 'left')
  text('音乐动物测试  ·  仅供娱乐', 1014, 1280, 29, 390, '#c7bfdc', 'normal', 'right')
}

// Avoid an unresolved spinner when a device fails to load the bundled image.
function renderPoster(page, result, duo) {
  return new Promise((resolve, reject) => {
    let finished = false
    const timer = setTimeout(() => finish(), 12000)
    function finish(path) {
      if (finished) return
      finished = true
      clearTimeout(timer)
      if (path) resolve(path)
      else reject(new Error('Poster unavailable'))
    }
    try {
      wx.createSelectorQuery().in(page).select('#posterCanvas').fields({node:true}).exec(info => {
        if (finished) return
        try {
          const canvas = info[0].node
          canvas.width = width
          canvas.height = height
          const sheet = canvas.createImage()
          sheet.onerror = () => finish()
          sheet.onload = () => {
            if (finished) return
            try {
              drawPoster(canvas.getContext('2d'), sheet, result, duo)
              wx.canvasToTempFilePath({
                canvas, x:0, y:0, width, height, destWidth:width, destHeight:height,
                fileType:'png', success:res => finish(res.tempFilePath), fail:() => finish()
              }, page)
            } catch { finish() }
          }
          sheet.src = '/animals.jpg'
        } catch { finish() }
      })
    } catch { finish() }
  })
}

module.exports = {drawPoster, renderPoster}
