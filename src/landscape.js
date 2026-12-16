// A fixed low-resolution grid keeps the scene crisp at every screen size.
export function drawLandscape(canvas) {
  const ctx = canvas.getContext('2d')
  let seed = 613
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function block(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function gradient(y, height, colors) {
    const g = ctx.createLinearGradient(0, y, 0, y + height)
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
    block(0, y, 420, height, g)
  }
  gradient(0, 164, ['#10112c','#292361','#5d47ac','#bc77c9','#ffae95'])
  for (let i = 0; i < 230; i++) {
    const x = random() * 420, y = random() * 115
    block(x, y, 1, 1, '#eadeff' + ['55','99','ee'][i % 3])
    if (i % 23 === 0) {
      block(x - 1, y, 3, 1, '#ffddf6aa')
      block(x, y - 2, 1, 5, '#ffddf6aa')
    }
  }
  for (const [x,y,n] of [[165,52,39],[325,36,23],[91,68,14]]) {
    for (let i = 0; i < n; i++) {
      ctx.globalAlpha = (1 - i / n) ** 2
      block(x + i, y - i * .48, 2, 1, '#fff1f8')
    }
    ctx.globalAlpha = 1
  }
  const moon = 250
  const halo = ctx.createRadialGradient(moon, 82, 20, moon, 82, 97)
  halo.addColorStop(0, '#ffbabc88')
  halo.addColorStop(1, '#fb84cf00')
  block(0, 0, 420, 164, halo)
  for (let y = -25; y <= 25; y++) {
    const r = Math.round(Math.sqrt(650 - y*y))
    block(moon-r, 82+y, r*2, 1, y < 9 ? '#fff3dc' : '#ffe1cc')
  }

  // Stacked cloud banks with warm lower edges.
  function cloud(x, y, w, h, shade, rim) {
    for (let i = 0; i < w; i += 2) {
      const t = i / w
      const top = Math.sin(t*3.14) * (.64 + .22*Math.sin(t*15) + .13*Math.sin(t*36))
      const size = Math.ceil(top*h + random()*2)
      block(x+i, y-size, 2, size, shade)
      if (random() > .55) block(x+i, y-size, 3, 1, rim)
    }
    for (let i = 0; i < 10; i++) block(x-12+random()*w,y+random()*5,random()*w*.37,1,rim)
  }
  cloud(303,83,143,47,'#5745a1','#8864c6')
  cloud(67,92,124,36,'#644fae','#9972da')
  cloud(265,96,73,9,'#dc8dc5','#ffb9be')
  cloud(129,106,111,15,'#b57aca','#ffc1d2')
  cloud(322,111,118,30,'#9c68bd','#ed96c7')
  cloud(193,120,93,6,'#f897b1','#ffbfab')

  function pine(x, y, h, color) {
    block(x, y-h, Math.max(1,h/42), h, color)
    for (let i = 2; i < h*.9; i++) {
      const spread = i * (.12 + .09*((i/h*7)%1)) + random()*h*.03
      for (const side of [-1,1]) {
        const w = Math.floor(spread * (.6+random()*.5))
        block(x + (side < 0 ? -w : 0), y-h+i, w, 1, color)
        block(x + side*w, y-h+i, 1, random()*h*.05, color)
      }
    }
  }
  function ridge(points, base, color, trees = 0) {
    let noise = 0
    for (let i = 1; i < points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i]
      for (let x = x0; x < x1; x++) {
        noise = noise*.83 + (random()-.5)*3
        const y = Math.floor(y0 + (y1-y0)*(x-x0)/(x1-x0) + noise)
        block(x, y, 1, base-y, color)
        if (trees && random() < .45) pine(x,y+2,trees*random()+3,color)
      }
    }
  }
  ridge([[0,90],[132,96],[176,124],[201,116],[235,138],[256,129],[263,132],[306,102],[346,126],[420,91]],165,'#8858a7')
  ridge([[0,110],[105,88],[160,113],[182,130],[194,127],[249,153],[298,133],[324,116],[420,125]],165,'#503d8a')
  ridge([[0,95],[116,127],[152,131],[180,149],[238,164]],166,'#302966',7)
  ridge([[264,164],[314,147],[376,118],[420,124]],166,'#372965',9)
  gradient(165,75,['#c083c1','#6354ab','#302964','#17172e'])
  for (let i = 0; i < 670; i++) {
    const y = random()*75
    const reflection = i%3 === 0
    const x = reflection ? moon + (random()-.5)*(23+y*.75) : random()*420
    block(x,165+y,random()*12,1,reflection ? '#ffdbc286' : '#3d338c66')
  }
  ridge([[0,115],[137,151],[174,176],[218,187]],188,'#211d49',14)
  ridge([[0,80],[107,140],[157,185],[207,218],[254,242]],245,'#121329',31)
  ridge([[323,184],[354,154],[391,147],[420,126]],185,'#1b193e',24)
  for (const [x,h] of [[375,85],[397,122],[416,152],[357,57],[139,70],[167,58],[183,34]])
    pine(x,199,h,'#101128')
  const ink = '#0b0c1b'
  ridge([[250,244],[277,212],[280,196],[302,190],[333,191],[359,180],[420,167]],245,ink)
  for (let x = 282; x < 420; x++) {
    const y = 192 - Math.max(0,x-329)*.26 + random()*3
    block(x,y,2,50,ink)
    if (random() < .42) block(x,y-random()*5,1,5,ink)
    if (random() < .28) block(x,y+random()*6,random()*4,1,'#533976')
  }
  // Cat watching the moon from the overlook.
  const cat = [
    ' #         #',' ##       ##',' ###     ###',' ###########',
    '############','############','############',' ##########',
    '   #######','   ########','   ########','  ##########',
    '  ###########','  ###########','  ############','  ############',
    '  ############     ##','  ############    ##','  #################',
    ' #################'
  ]
  cat.forEach((line,y) => [...line].forEach((c,x) => {
    if (c === '#') block(307+x,173+y,1,1,ink)
  }))
  for (let i=0; i<56; i++) {
    const x = random()*420, y = 152+random()*80
    if (x<202 || x>330) block(x,y,1,1,'#ffca9e')
  }
}

