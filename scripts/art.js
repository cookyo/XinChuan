const fs = require('fs')
const shapes = {
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 star:'M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18L5.8 21.5L7 14.5L2 9.5L9 8.5Z',
 edit:'M14 4H5Q3 4 3 6V19Q3 21 5 21H18Q20 21 20 19V11M9 15L10 11L19 2L22 5L13 14Z',
 error:'M6 3H18Q20 3 20 5V21H6Q3 21 3 18V6Q3 3 6 3M4 17H20M9 7L14 12M14 7L9 12',
 time:'M3 11A9 9 0 1 1 5 18M2 6L3 11L8 10M12 7V12L16 14',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 chart:'M4 20V12H8V20ZM10 20V4H14V20ZM16 20V8H20V20Z',
 user:'M17 8A5 5 0 1 1 7 8A5 5 0 1 1 17 8M3 21Q4 15 12 15Q20 15 21 21Z',
 back:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',
 news:'M4 3H17V18Q17 21 19 21H6Q3 21 3 18V3ZM17 9H21V19Q21 21 19 21M7 8H13M7 12H13M7 16H11',
 feather:'M3 21L15 9M6 18V12L14 4A4.3 4.3 0 0 1 20 10L17 13H13L15 15L12 18Z',
 flag:'M5 22V4C10 0 14 8 21 4V15C14 19 11 11 5 15',
 school:'M2 9L12 3L22 9ZM3 21H21M6 12V18M12 12V18M18 12V18',
 clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14'
}
const url = svg => 'url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'")'
let css=''
for(const [id,path] of Object.entries(shapes)){
 const color=({error:'#ff7352',star:'#f8a423',time:'#17b798',news:'#3477ff',feather:'#11b398',flag:'#ff9453',school:'#8463ee',next:'#a2adc2',back:'#18233b',clock:'#6c7a91'})[id] || '#316bfa'
 const icon=(stroke,fill='none')=>url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${path}" stroke="${stroke}" fill="${fill}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`)
 css+='.'+id+'Icon{background-image:'+icon(color)+'}\n'
 if(['book','chart','user','star'].includes(id)) css+='.muted .'+id+'Icon{background-image:'+icon('#909bb1')+'}\n'
 if(id==='star') css+='.saved .starIcon{background-image:'+icon(color,color)+'}\n'
}
const hero=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170">
<defs>
<linearGradient id="a" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#b4dbff"/></linearGradient>
<linearGradient id="b" x2=".4" y2="1"><stop stop-color="#96eeff"/><stop offset="1" stop-color="#418fff"/></linearGradient>
<linearGradient id="c" x2="0" y2="1"><stop stop-color="#ffdf7b"/><stop offset="1" stop-color="#ff9238"/></linearGradient>
</defs>
<ellipse cx="107" cy="137" rx="78" ry="14" fill="#0a40cb" opacity=".24"/>
<circle cx="108" cy="87" r="69" fill="#fff" opacity=".09"/>
<ellipse cx="105" cy="84" rx="100" ry="39" transform="rotate(-31 105 84)" fill="none" stroke="#fff" opacity=".45"/>
<g transform="translate(3 11)">
<path fill="#1748cb" d="M24 104L102 75L171 97V113L95 140L24 119Z"/>
<path fill="url(#a)" d="M95 124L168 99V110L95 136Z"/>
<path fill="#4eafff" d="M24 104L101 78L171 97L95 125Z"/>
<path fill="url(#c)" d="M35 86L110 63L177 85V99L105 124L35 101Z"/>
<path fill="#fff5de" d="M38 90L105 110V120L38 98Z"/>
<path fill="#ffdf80" d="M35 86L107 61L177 85L105 111Z"/>
<path fill="#1c5de4" d="M19 77L99 53L167 73V87L94 111L19 90Z"/>
<path fill="url(#a)" d="M24 81L94 101V108L24 87Z"/>
<path fill="url(#b)" d="M19 77L96 51L167 73L94 103Z"/>
<path fill="#80b2fb" d="M28 74L86 41L159 69L93 99Z"/>
<path fill="url(#a)" d="M28 71L77 42Q98 41 119 58L93 97Q61 72 28 71"/>
<path fill="#fff" d="M93 97L119 58Q139 47 165 58L151 78Q123 76 93 97"/>
<path stroke="#aecbfc" stroke-width="3" fill="none" d="M60 60Q77 60 96 74M50 66Q72 66 90 80M119 69Q133 62 149 64M114 76Q128 69 143 70"/>
<path fill="#ff7551" d="M130 80L145 78L151 96L143 93L137 101Z"/>
</g>
<g transform="rotate(33 115 53)">
<rect x="107" y="9" width="16" height="63" rx="5" fill="url(#c)"/>
<path fill="#ff8752" d="M107 15Q107 7 115 7Q123 7 123 15V21H107Z"/>
<path fill="#fff" d="M107 19H123V25H107Z"/>
<path fill="#ffefc3" d="M107 71H123L115 89Z"/><path fill="#263c9d" d="M112 82H118L115 89Z"/>
<path stroke="#fff9b0" stroke-width="4" d="M111 25V71"/>
</g>
<path fill="#ffdf82" d="M48 19Q49 30 60 31Q49 32 48 43Q47 32 36 31Q47 30 48 19M176 39L179 46L186 49L179 52L176 59L173 52L166 49L173 46Z"/>
<circle cx="27" cy="65" r="4" fill="#9bf3ff"/><circle cx="180" cy="134" r="5" fill="#ffce67"/>
</svg>`
fs.writeFileSync('miniprogram/art.wxss',css+'.art{background-image:'+url(hero)+'}\n')
