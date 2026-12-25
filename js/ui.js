// §K　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · ui.js：介面：上方資訊、對話、底部選單各分頁、設定
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 介面 =================　§K2 §K2-7 §K2-9 §K2-10 §K總
// v17.57 新介面零件：圖示（ART.ui，設計稿 design/ui）、點圖示跳說明框
// IC('金幣', 2) → 放大 2 倍的像素圖示；gray=1 變灰（不能按／空格）
function IC(n, sc = 2, gray){ const u = ART.ui[n]; if (!u) return ''; return `<img class="ic${gray ? ' gy' : ''}" src="${u[2]}" width="${u[0] * sc}" height="${u[1] * sc}" alt="${n}" draggable="false">`; }
// §K2-7 v22.84（開發者 12/20「左上 1年1月・1週 天氣（符號）」）：天氣小圖（Claude 畫，外框兩格粗）
if (typeof ART !== 'undefined' && ART.ui) Object.assign(ART.ui, {"晴": [26, 26, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAABKUlEQVR4nL2WMQ6DMAxFQySOwMqEECtcgAlmTsDhOEF3pm5M7VpVnbpyAzqkUxA134akiD+1iu1nO4mDUo4q09yUaW5c/bQrBP0+FGQD912k+i5yhkGQT2u2fAPJ8Pq8B9za1jpd08iQa83SmYNwvmxFfRepqh3noFxLlmvURwTRbCQIZ0MhLMjCaLZItGoEEUEWJkEQjLOZDwO98QgSJo0Kk2YVBB0AGk8jA5SRBXxeFy7pWSiedrnxLhAab/cI2gORpO0GVu24a1OpHrf3z38unqaBXSCcUDzv420ryYrY7XgjyLINVFkRryDSBDltBK0qQlNYagkaUygxdtRzfbc20jOBfE97+KBQ6XZ2TUNtpqE23NcQt5/w1P1zl7yeCaqt1h0q3w/ILzkVC17EQln3AAAAAElFTkSuQmCC"], "雨": [26, 26, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAAxklEQVR4nGNgGAVkAkZSFNurGf7HJn7w1nmC5hBUgMtwUi3DKYnNgum7dmNVm+nmStAyrBLIlqAbrikvzMDAwMBw/eFbkixjwWUJNtdrygtjWEAsYCJFMbmWYFiEzzeEAEwPrsRDko8osQzFIlhEwiKWmoCqPsIHMFIdDBw4epaqFhHMR+QAbHkJa9ARU3aRYglRAJvviBVDBngTA0wzsiHEihFtEUyTbNV2OJ9YMZJ9RE2AN+KQXQeLZGLFSAbUSgyjYPADAIJpaDUI5LUyAAAAAElFTkSuQmCC"], "雪": [26, 26, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAAyklEQVR4nNWWOw7CQAxEJyhngRrqSHALxMk4AsotQKIONRyEFqqhGHa0lpDWYZpkLSc7T/Z+OgS1Xa5fpfjlcesi3y+iE/2qjxvnWHW+TwCA3WoTmoDEzYh6DTjHjEfzNJ5HRKkzPmskx+lZ/F8ekTqvdZmSjIehmNduHen6iXYdpXn70xXAN1l7IufYyXWXimTzrZGSaC3ya8QXR0aRUB1zTCnJfHZvqnbuKFl6jezu7Va8junc1YzK7zonVwOn5l0XupMBf3SvewMvB3cTDI4fegAAAABJRU5ErkJggg=="], "颱風": [26, 26, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAA40lEQVR4nGNgGAVkAkZSFNurGf7HJn7w1nmC5hBUgMtwUi3DKYnNAvOISKxqT65YTtAyrBLIluAynFTLWHBZQqwFxAImqppGrEWU+AamB1fioaqP8FmGYhEsImERS01AtzjCSHUw8OTRE6paRDAfYQO7F4kyuMa9ximPLS9hDTp8OZwcS3BahKwBWePuRaIoNLo6fA7EaREs+OzVDP/DDID5BEYfvHWeEVkdLrNwWgTTJFu1HYWPHGzIlqCrI8oiZM2P2zzh4vgsgamjqPRGNhTdMFziJAH0YMAVLMRWjKNg8AMAq6qDdXjWIjEAAAAASUVORK5CYII="]});
// v20.22：「小地圖」圖示（摺起來的地圖，16×16 像素；開發者 12/23 選新圖，外框兩格）
(() => { try { const R = ['.aaaaaa..aaaaaa.', 'aaaaaaaaaaaaaaaa', 'aabbbbaaaabbbbaa', 'aabbbbccccbbbbaa', 'aab22bcccc3bb3aa', 'aa222bc44cb33baa', 'aab22b44ccb33baa', 'aabbbb4ccc3bb3aa', 'aab3bbccc2bbbbaa', 'aabb3bcc22bb3baa', 'aabbb33cc2b3bbaa', 'aab22bc3333bbbaa', 'aabbbbccccbbbbaa', 'aabbbbaaaabbbbaa', 'aaaaaaaaaaaaaaaa', '.aaaaaa..aaaaaa.'],
  P = { a:'#3f2631', b:'#f8e4b0', c:'#dcb87a', '2':'#5aa046', '3':'#d8402e', '4':'#5ab4e0' }, c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  R.forEach((r, y) => [...r].forEach((k, x) => { if (P[k]) { g.fillStyle = P[k]; g.fillRect(x, y, 1, 1); } })); ART.ui['地圖'] = [16, 16, c.toDataURL()]; } catch (e) {} })();
// §K0-1-4（方絢 12/23「可以，8 張都做進去」）：教學卡、選單的圖示重畫（16×16、外框兩格；改圖用 tools/item_icons.py tut）
if (typeof ART !== 'undefined' && ART.ui) Object.assign(ART.ui, /*TUTIC*/{"金幣疊": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAwElEQVR4nGNkQAL2aob/GbCAg7fOM2ITZ2BgYGAipJmQHCO6ggObJFEUOPg9x+sSJmTOgU2SDAzqWyEYClbm/8VlOQMDAwMDC4bITW+cipFdCnMNigEv9z7Baxu6YQdvnWdECQN0/8MMFXeWQRFDDhfiXAALE6j3Vub/ZQifyIxpALpNcIAnXAi6QNxZBm/YEHQBtjBANnCQucDB7zlGygufyMywkuEJhhgMwNM2vgyDCxy8dZ6RCZlDqmYGBgYGACmrVu9lK2WFAAAAAElFTkSuQmCC"], "狀態卡": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA4ElEQVR4nGNkQAP2aob/0cWQwcFb5xmR+YzEaMJnGCM2za0h8lg1VK95iCEGN+DA2ZUoEkfbyxhOX33FwMDAwGCqLcZgXdkFl3t48QBDfNJ0BgYGBgYWXM6zruxisCbsC1QDLrmXMDAwMDDo7exhYMjpwK5jSgUKl4kIS4h3gd7OHpw2EWWA+7ZqBgYGBoadXq0MDS8noChsEC/AagB1vbDTq5WgjXgNeLkohIGBgYFBPG4NA8NdLAYoT8AQop4XHl48wMCgn4NgMwRgqr54AEMIa14gBTChZ09SwMFb5xkBeWg+ppf+6XIAAAAASUVORK5CYII="], "聊天心": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAu0lEQVR4nGNkQAL2aob/GYgAB2+dZ4SxmUjVjK6WEV3gwM1zeDU7qBuhuISRFM0MDAwMF+68ZCjw9oTz4V6Aa06ohmAYQOMbqIgzTNi6HdMAuGIcGlHYSIAJQ2RBK34/EDQAh02Xbj8hwgActl+6/YRB7+hCIl2AZgg+zSgGIMcvzBBsmtGjkeiEdOHOSwYGBgYUzQdvnWdkgTHQkzK6TegAlh8ww4AEzXAvoHsDl2JsgAmfQkKaGRgYGACeMl0CzN2gdQAAAABJRU5ErkJggg=="], "名牌": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA5klEQVR4nGNkwALs1Qz/YxM/eOs8I7oYE7Gacckx4pI4sEkShe/g9xyri5jw2fhy7xOGl3uf4JJmsFcz/M8IMyArZT9OhdjAtDmODAwMDAwsyIJheb+I0lyXcB/OZkGXnBAegMIvWLkBr2EosYCuGVls14oFDLtWLMCQx3BBQWMaqgH1sxgYGBgY3CISCLsABhzCJmKIEeWCgpUbGBhubGM4sCofVQyPC1AMCNjBzcDAEIqq4gEDwwaPrwy7VizAaghWL2ADBF1w5dxNBr1z2DXXrcBtMCO+pEwMYMKWRYkFB2+dZwQAmhtMbhwqAoIAAAAASUVORK5CYII="], "黑板": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAu0lEQVR4nGNkYGBgsFcz/M9ABjh46zwjI7maYYAFxpiVr0uSxrSJl1ENYGBgYCjkEyFKc9z2E3A2E7rk1pheOEYXxwYwDGBgYGDwXlLM4L2kGEMzNkNYMESgCpENQGYT7QJ0A0nyAi4NRHkBm3ORxd7efYHbAHRJYgBqOrj1AENB+NKjDAwMDAwro62xGoCRlGEpEpbSCIkzHbx1npGQImQx5CR/8NZ5RkYGBty5EWY4PnkmZIXYNBOSBwBuxFbqJ8P6eAAAAABJRU5ErkJggg=="], "採集籃": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABK0lEQVR4nGNkwAHs1Qz/I/MP3jrPiE0dXBBdAyEAM5AJn2aHbZYMDtss8bqQEVkzTPEBr+MoGo+ffc3ws/YOijwMMKFrZmBgYGBvVmFoaP7B0ND8gwFd/vjZ1wzszSpwcRZ0px0/+5ph5zZeBoYFcxkYEpIZguKeMFgFLGJgeAhVEFTFcPzsa0wXwJxlaSwKEUhIRjHYrZSfgYGBgeFfTTzDz9o7cHF4GKzs8UR3DE6wacUBhqVnvmN64eG1a0QbAgNwL4SXbGeQ19JiYGBgYJDX0sLJvnjpFdx2BgYGBpaDt87DvfHw2jUGeS0tuEtwsWHg4K3zjChegCmC2YiNffHSKxRDMMKAFBcwMEDzAnJqjDbhxBFcEIDs/4O3zjNSJzMhC5CimYGBgQEA1hiHCGJzRJQAAAAASUVORK5CYII="], "兩個人": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA4UlEQVR4nGNkgAJ7NcP/DFjAwVvnGbGJwwATPs2E5BgYGBgYkRUEaHKiSG64/h2nRpjLmHBpxiWG7jIWZMGCxjQURRPqZzEwMDAwHJgkiSLukPccbgjcBQWNaQwOYRMRisImMhQ0pmFoRjcQxQUHVuVjZTNIhKGa8GIVnAl3AbLtKGISYRguQzYQHgsCXUcwDGBgYGDYoLAaqzjMUCasslDw4Pxt3C6DAhYMWTRwwNKQgaH/EIaYw/HzhF2AC1y6/QbOJssAZIDihQfnbxO0ER0wEsoshAAToeyKDxy8dZ4RAB+MSYgOTLIXAAAAAElFTkSuQmCC"], "案件本": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA7klEQVR4nGNkYGBgsFcz/M9AJDh46zwjMp+JFM3YLGOBMVpD5Alqrl7zEEOMBZlj3bqegeHLbayaj7aXobgC5hUUAxi+3GbYtXYDipBbcABWA2GGsKBLYNVwNYHB2o+B4YAfJwMDAwODQ9x3uCEYBiC7wC04gIHhagLDAbmjcLELr74xHFjkCjcEvwugmh0kGRgOPMfqEwYmbC5ADwdkzQZiXChyxIUBHkAgDBYwOFy1RgkDh0fWcP8T5wJtiCFEuWBCTAJe5264/p0hQJOTIUCTk2HDdbRYwJZMiQGMDAyk5UasBhAL0C06eOs8IwCIUlbKLXdV5gAAAABJRU5ErkJggg=="], "篷車": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAs0lEQVR4nGNkQAL2aob/GYgAB2+dZ4SxmUjVjK6WEV3gwNmVeDU7GIejuIQJQzOPKlzBw4sHMAxYOC8TxSVwL8A1f7lN0AvIhjChyBChGR0wEVZCYwNYYIxbU8uwKrh1ZBtxBjAwMDCcv/SKKFsN9cTgbEbkaAzQ5IRLbLj+HUUTLjkWZAUF5SYIHZ1n4ArxyWEE4oTOMzidjk2OYi9g5AVSwMFb5xmZYAxcCvDJMTAwMAAAkMBSXaCU2eQAAAAASUVORK5CYII="], "帳篷": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAm0lEQVR4nGNkwAHs1Qz/I/MP3jrPiE0dEzGacYnhNAAGDiywZTiwwBafEkwD0G26dfI6XlfgdAHMZjVzTYZZmSLEuQCXP/GpweoCbP7G5Qq4Adhsr244wVDdcIJBzVwTpyswXIAv1LG5ggmf7chsXK5AcQGhOMfmCiZCthNyBdwFxNiOzRV4kzIxgJGYxIMPMOHKpsSAg7fOMwIAfNk9aKv1uZ8AAAAASUVORK5CYII="], "素材堆": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABDklEQVR4nGNkIADs1Qz/I/MP3jrPiMxnIkUzNjGcBiArNJh3jsFg3jmsclgNQNc8wRrBRgcs+JwL01BwFMI/sPsigwCaGiZcmtHBgd0XsYqzIGtuDZFHkaxOMmIwmHcOp2a4C5A1W8cHMFjHB8DFLiQZwRULLE/EMIAR5oLWEHkG6/gAhpfnTzAwMDAwiBtaMEwom8VgUjMPRUNNdCScffDWeUa86QAGbEzU4WyfohoUORZkztGFG+DOP7pwA1z8yJmbWA22VzP8z4gciAGanCgK0J0PAyfOXmXY0tcCccHBW+fhhmy4/h2uqGXpcpyakQE8Y2BLC+j+hQGY7SgGIANiEhYDA55YQM+y+NQAAJyZY0wVSH2GAAAAAElFTkSuQmCC"], "強化劍": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA00lEQVR4nGNkQAP2aob/kfkHb51nRFeDDFAk0TUjG4Ish2wonIGsYMGhIwwMDAwMCXY2OG2GGcKELrHg0BEGBXEuBgYGBoaQuh4UOYVVlhiuxTAAF4BpRjeEKAOQNaHzWYgx4EHYcbhGGBsGiPYCNnDw1nlGsg1AiQVc8Y8O0J3PwABNBzADDmySxKrRwe85VtsxDIAZMqH8AwMDAwNDpNsXhvCJzFg1ohiAbkiAJicDAwMDw4br3/FqRjEAm1dgTseXobCmA3Q/4wMo0YjNJkLZGQC1vlHMir+mTAAAAABJRU5ErkJggg=="], "盾牌": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA90lEQVR4nMWTr27CUBjFfxeqEJNN+gJLJSgytRos1BAcCU+wt5jeJGqSLDUdCYJgWjnMVSSlNTXN3gC3gGhabm8LYZgd9f0755775V4B8PzYO3IHwlgKcS+5gFEEwdL6E9EZ/lQFAIKHFW/bQ5n7ow4A7tdBHWOePQFtAFpqQyUX+N5lV520rnZvwP8LGE1F3x7nwR76Bvh2nrqRRyoTMM+zlXcQLC3cyCubzscgr882AKQyYW1Omby3z1cIYylusZrKpFYLYykEVJ+y7kIl66eXAk0iAN3Fa0kEamSAin39X3y+/NaIKrkm0CSiQ9/ZxQXqQpeWfQKTJ1WVsMafWwAAAABJRU5ErkJggg=="], "小屋委託": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA5ElEQVR4nJ2TrQrCYBSGnw0x2+yCZkVYXVs2uWnQBS/AJl6CbZcwDeJuwbYqyGyCFqvNbNEgR/bt13nSOR/nfd8HtqMBmJ3eiwoVXiJNer2qOBlYkybYTH8S25O1MtfiQ7M7LhTfT9vUm2Kw3/mpBctxC00Vg7LlUoMkgeW4uIc5AL7hVScQsfSruvGdzU7vFV4iLZdg2zql0hbPA8FmqnyJXAIrQQAoBJkGQpCVLgSFBkIg6dfjQ1lu9xvcZud8g3j5hgcGePYAgNFyCIDNx0DuQTHI+tPKSvvnmOIEevw0q4oB3gZ8TWUVtFnmAAAAAElFTkSuQmCC"], "夜晚": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqElEQVR4nGNkQAP2aob/0cWQwcFb5xmR+XAOIY24DGLEppnbsh2rpq/HKzEMYSFGI7o8skEsuJy+tfkQnO1dawcRW+DO4J2wEy5ur2b4nxFmALLt2DTj8g4TMTbjAxgG4AJbF7hTZgCy34k2ANk72PgMDAwMLOgC3rV2KAqxacLqAuS4xRV4MHFktSgpkVBCQrcMIyXCJIhNynAXILuCWICSmZABqdkZAKHDTUWwFuRtAAAAAElFTkSuQmCC"], "急救箱": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAnklEQVR4nGNkwALs1Qz/YxM/eOs8I7oYE7Gacckx4pJoDZFH4VeveYjVRYz4NMM0ofNRXAAz4IClIS6XY4BLt98w5L15zMDAwMDAgiKzYC5xJlj7w5kYgYgCEpIhGA/AbwARgAWrKLqtMD4WL9LIBTCb8NhMGxc8efkRVbazD0Kji2Mz4NLtNwwMQXEkuwBrUiYFMGHLosSCg7fOMwIAzBY2KlTl9zcAAAAASUVORK5CYII="], "兩棵樹": [16, 16, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAvElEQVR4nGNkQAP2aob/YeyDt84zosujAxQFyJqRDcFnKBM2zQ7bLHEais5nYkADMM3IhuAzlAmX0w8ceULQUAwXICtwsJFhYKiSxWkozFIUAw54HUdV3PaYoKFMuAIPphiboVi9gM1/6DZidQGy85Ftg9noYCODYTAM2KsZ/scZiHgBkisIegEW8q7zniFiASkcGLGlgdYQeYbTV18xbLj+Ha/YwVvnGZmIyTDYAEwfwcxEyAAmbIKkiAEA5Fhs4pp1q/0AAAAASUVORK5CYII="]}/*TUTIC-END*/);
// 教學卡用的房子：直接拿地圖上真的那一間
const bldIC = (k, n) => { const b = BFRONT[k]; return b ? `<img src="${b[2]}" width="${b[0]}" height="${b[1]}" alt="${n}" draggable="false" style="image-rendering:pixelated">` : ''; };
// 說明框文字：圖示名 → [名稱, 一行說明]。畫面上只放圖示＋數字，點一下才看說明
const TIP = {
  '金幣':['事務所的錢', '事務所現在有的錢'], '名聲':['名聲', '勇者的名氣，越高委託越好'], '心情':['心情', '太低會不想出門、亂發脾氣'], '體力':['體力', '出任務會消耗，休息補回來'],
  '壓力':['壓力', '太高容易生病、出事'], '信任':['信任', '他有多相信你這個經紀人'], '戰力':['戰力', '武器加防具加等級的強度'], '防具':['防具', '越好越不容易受傷'],
  '時間':['時間', '還剩多久'], '危險':['危險', '骷髏越多越可能回不來'], '口碑':['口碑', '外界對事務所的評價'], '代表作':['代表作', '旗下勇者拿過的大成就'],
  '經驗':['經驗', '滿了就升級'], '下降':['每月開銷', '每個月固定花掉的錢'], '鎖':['還沒看出來', '相處久一點才知道'],
};
const TIPA = (n, nm, d) => { const t = TIP[n] || [nm || n, d || '']; return ` data-tip="${esc(n + '|' + (nm || t[0]) + '|' + (d || t[1]))}"`; };
const setH = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } };   // 一樣就不重畫（圖示是 data URL，重畫會閃）
document.querySelectorAll('[data-ic]').forEach(e => { e.outerHTML = IC(e.dataset.ic, +(e.dataset.sc || 1)); });
// v19.35（K4-0 定案草圖 01-01）：書籤四個圖示照草圖的畫素圖（外框 #3f2631），平常圖示塗書籤色、翻開的那條圖示塗淡卡其
const TAB_PX = {
  he:['...####....', '..#yyyy#...', '..#ysys#...', '..#yyyy#...', '...####....', '..#rrrr#...', '.#rrrrrr#..', '.#rrrrrr#..', '.########..'],
  case:['.########.', '.#wwwwww#.', '.#w####w#.', '.#wwwwww#.', '.#w###ww#.', '.#wwwwww#.', '.#w####w#.', '.#wwwwww#.', '.########.'],
  office:['....##....', '...#rr#...', '..#rrrr#..', '.#rrrrrr#.', '##########', '.#wwwwww#.', '.#ww##ww#.', '.#ww#bw#.', '.########.'],
  store:['##########', '#bbbbbbbb#', '##########', '#bbb##bbb#', '#bbb##bbb#', '#bbbbbbbb#', '#bbbbbbbb#', '##########'],
  gear:['...#..#...', '..######..', '.##gggg##.', '##gg##gg##', '.#g#..#g#.', '.#g#..#g#.', '##gg##gg##', '.##gggg##.', '..######..', '...#..#...'],
  hour:['#########', '.#######.', '..#####..', '...###...', '....#....', '...###...', '..#####..', '.#######.', '#########'],
  menu:['#########', '#########', '.........', '#########', '#########', '.........', '#########', '#########'],
  bell:['....##....', '...#yy#...', '..#yyyy#..', '..#yyyy#..', '.#yyyyyy#.', '.#yyyyyy#.', '##########', '....##....', '....##....'],
};
function tabPx(name, col){ const R = TAB_PX[name], w = Math.max(...R.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = R.length; const g = c.getContext('2d');
  R.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = ch === '#' || ch === 's' ? '#3f2631' : col; g.fillRect(i, j, 1, 1); })); return [c.toDataURL(), w, R.length]; }
try { const css = []; [['hero', 'he', '#b0704a'], ['quest', 'case', '#4a6a8a'], ['office', 'office', '#c98a1c'], ['gear', 'store', '#3c8c46'], ['menu', 'menu', '#f8c844']].forEach(([t, nm, col]) => {
    const [off, w, h] = tabPx(nm, col), [on] = tabPx(nm, '#e2d2aa');
    css.push(`#app nav button[data-t="${t}"] .tbi{width:${w * 3}px;height:${h * 3}px;background-image:url(${off})}#app nav button[data-t="${t}"].on .tbi{background-image:url(${on})}`); });
  [['bSet', 'gear', '#bebec8'], ['bell', 'bell', '#fac846']].forEach(([id, nm, col]) => { const [u, w, h] = tabPx(nm, col), el = $(id) && $(id).firstElementChild; if (el) el.outerHTML = `<span class="tpx" style="width:${w * 3}px;height:${h * 3}px;background-image:url(${u})"></span>`; });   // 右上齒輪、鈴鐺也照草圖的畫素圖
  const st = document.createElement('style'); st.textContent = css.join(''); document.head.appendChild(st); } catch (e) {}
[['pGold', '金幣|事務所的錢|事務所現在有的錢'], ['pFame', '名聲|名聲|勇者的名氣，越高委託越好']].forEach(([id, t]) => { const e = $(id); if (e) e.setAttribute('data-tip', t); });   // v19.12：pGold 第 2 批已拿掉，找不到不要整支停掉
// 「正在做什麼」前面的圖示
function actIc(h, t){
  if (/睡|休息|臥床|躺|擺爛|診所/.test(t)) return '休息';
  if (h.act === 'hunt' || /打|魔王|對決/.test(t)) return '戰力';
  if (h.act === 'mission') return '任務';
  if (/路上|出發|馬車|傳送/.test(t)) return '商隊';
  if (/大會|鬥技|比賽/.test(t)) return '代表作';
  if (['gone', 'private', 'dying', 'strike'].includes(h.act)) return '驚嘆';
  return '村子';
}
function placeAt(bx, el){   // 小框放在被點的東西下面（放不下就上面），箭頭指著它
  const app = $('app').getBoundingClientRect(), r = el.getBoundingClientRect();
  bx.classList.add('on'); const w = bx.offsetWidth * UIZ, h = bx.offsetHeight * UIZ, cx = r.left + r.width / 2 - app.left;
  const x = clamp(cx - w / 2, 8, app.width - w - 8), below = r.bottom - app.top + h + 14 < app.height;
  bx.style.left = x / UIZ + 'px'; bx.style.top = (below ? r.bottom - app.top + 10 : r.top - app.top - h - 10) / UIZ + 'px';
  bx.classList.toggle('up', !below); bx.querySelector('.tar').style.left = clamp(cx - x, 12, w - 12) / UIZ + 'px';
}
function popAt(el, html){ const bx = $('popbox'); bx.innerHTML = html + '<i class="tar"></i>'; placeAt(bx, el); }
document.addEventListener('click', e => { const p = $('popbox'); if (p && p.classList.contains('on') && !p.contains(e.target) && !(e.target.closest && e.target.closest('[data-np]'))) p.classList.remove('on'); }, true);
function showTip(el){
  const [n, nm, d] = el.dataset.tip.split('|'), bx = $('tipbox'), app = $('app').getBoundingClientRect(), r = el.getBoundingClientRect();
  bx.innerHTML = `<div class="tbr">${IC(n, 2)}<b>${esc(nm)}</b></div>${d ? `<div class="tbd">${esc(d)}</div>` : ''}<i class="tar"></i>`;
  bx.classList.toggle('wd', el.dataset.tipup === '2'); bx.classList.add('on'); const w = bx.offsetWidth * UIZ, h = bx.offsetHeight * UIZ, cx = r.left + r.width / 2 - app.left;
  const x = clamp(cx - w / 2, 8, app.width - w - 8); let below = r.bottom - app.top + h + 14 < app.height && !(el.dataset.tipup && r.top - app.top - h - 14 > 0);   // v22.88（Duet 薪酬試玩：信任的說明框蓋住下面的傷病、藥水按鈕）：標了 tipup 的，上面放得下就放上面
  bx.style.left = x / UIZ + 'px'; bx.style.top = (below ? r.bottom - app.top + 10 : r.top - app.top - h - 10) / UIZ + 'px';   // 說明框自己也縮放，位置要除回去
  { const ng = !below && el.dataset.tipup === '2' && document.querySelector('#mission.on .dpl'); if (ng) { const b = ng.getBoundingClientRect().bottom - app.top + 6; if (r.top - app.top - h - 10 < b) { if (b + h + 4 < r.top - app.top) bx.style.top = b / UIZ + 'px'; else { below = true; bx.style.top = (r.bottom - app.top + 10) / UIZ + 'px'; } } } }   // 中間放不下：改放到這一格下面，不蓋住自己
   /* 89-25：不蓋住「談成了」那行 */
  bx.classList.toggle('up', !below); bx.querySelector('.tar').style.left = clamp(cx - x, 12, w - 12) / UIZ + 'px';
}
document.addEventListener('click', e => {   // 點有 data-tip 的東西＝看說明；點別的地方＝關掉
  const t = e.target.closest && e.target.closest('[data-tip]');
  if (t) { e.stopPropagation(); showTip(t); } else $('tipbox').classList.remove('on');
}, true);
const ACT_TXT = h => ({
  idle:'在村子裡閒晃', rest:'在家休息', post:`在${(typeof cbPostN === 'function' && cbPostN(h.postZ)) || '據點'}過夜`, camp:h.campZ >= 0 && CELL_N[h.campZ] ? `在${CELL_N[h.campZ][h.campC || 0]}${typeof RAID !== 'undefined' && RAID ? (RAID.a < CR_BACK ? '的營地，有怪摸過來了' : '，打跑了怪，回帳篷睡') : `紮營${typeof campSleep === 'function' && campSleep(h) ? '，睡在帳篷裡' : ''}`}` : '在野外紮營',   /* v21.05 */ home:hourOf() < 7 ? (typeof t1On === 'function' && t1On() && dk() === 0 ? '在事務所' : '準備出門') /* v22.66（12/18 決定 11）：早上不寫回家中 */ : heroMap(h) === 'vil' ? '回家中' : '正在回村子的路上',   // v17.107：已經在村子裡就不要寫「回村子的路上」
  bed:typeof hwOn === 'function' && hwOn(h) ? (heroMap(h) === 'vil' && vMeet() ? '受了重傷，等人擡擔架來接' : heroMap(h) === 'vil' && vCarry() ? (bedPlace(h) === 'home' ? '被擡回家' : '被擡去診所')  : h.hw.k === 'heavy' ? `受了重傷，撐著樹枝走回${h.capBed ? '分部' : '村子'}` : `受了傷，一跛一跛走回${h.capBed ? '分部' : '村子'}`) : `臥床養傷（還要 ${h.bedDays + 1} 週）`,   /* §D4-2 12/20 */ slack:'整天躺著擺爛', strike:'罷工中，不肯出門',
  drink:'在酒館', mission:typeof mLine === 'function' ? mLine(h) : `出任務：${h.mission ? h.mission.n : ''}`, gone:'不知道去了哪裡', private:'失聯中', side:'在接外快（沒經過你）', visit:h.kidGo ? `去看${h.kidGo}` : h.famT ? '回老家照顧媽媽' : famTxt('回老家探望爸媽', famOf(h)), train:'跟教練特訓', dying:'倒下了',
  hunt:huntTxt(h), dead:'已離世', retired:'已退休', left:'已離開',
}[h.act] || '');
// v17.93：狀態跟著人在哪裡：還在村子裡＝準備出門／走去；人已到場才寫「在草原打野豬」；收工了就寫收工回家
function huntTxt(h){ if (h.zone < 0) return '打怪'; const Z = ZONES[h.zone], hr = hourOf();
  const nh = typeof nightHunting === 'function' && nightHunting(h);   // v21.17：夜裡加班
  if (hr >= 17.5 && !nh) return '收工回家';
  if (heroMap(h) === 'vil') return hr < (typeof huntWake === 'function' ? huntWake(h) : 7) ? '準備出門' : `走去${Z.n}${nh ? '加班' : ''}`;
  if (nh) { const [x0, y0, x1, y1] = Z.rect; if (h.x < x0 - 2 || h.x > x1 + 14) return `走去${Z.n}加班`; return `晚上在${Z.n}加班打夜行怪`; }
  const [x0, y0, x1, y1] = Z.rect; if (h.x < x0 - 2 || h.x > x1 + 14 || h.y < y0 - 2 || h.y > y1 + 2) return `走去${Z.n}`;
  const tg = h.target, at = `${Z.n} ${'①②③④'[h.cell || 0] || ''}・`; if (tg && tg.elite) return `${at}和${tg.mimic ? '寶箱怪' : '強敵'}對戰`;   // v19.36（定案草圖 01-01）：寫成「森林 ①・打蘑菇怪」
  // v20.43（開發者「顯示走去草原打野豬，但第一層根本沒野豬」）：還沒鎖定時寫身邊最近那隻（畫面上就是這層的怪），不再用路線的代表怪
  let m = tg && tg.ph != null ? tg : null; if (!m && typeof mons !== 'undefined') { let bd = 1e9; mons.forEach(o => { if (o.z === h.zone && o.ph != null) { const d = Math.abs(o.x - h.x); if (d < bd) { bd = d; m = o; } } }); }
  return `${at}打${m && MON_NAMES[h.zone] ? MON_NAMES[h.zone][monIdx(m)] : '怪'}`; }   // v17.107：寫正在打的那隻
function chipsOf(h){
  const c = [];
  if (h.burn > 70) c.push(['r', '倦怠']); else if (h.burn > 45) c.push(['o', '有點倦']);
  if (h.sta < 20) c.push(['r', '很累']); else if (h.sta < 40) c.push(['o', '有點累']); else if (h.sta > 80 && !(h.bedDays > 0) && h.act !== 'bed') c.push(['g', '精神好']);
  if (h.mood < 15) c.push(['r', '低潮']); else if (h.mood < 35) c.push(['o', '有點煩']); else if (h.mood > 75) c.push(['g', '開心']);
  if (h.stress > 85) c.push(['r', '快崩潰']); else if (h.stress > 60) c.push(['o', '緊繃']);
  if (h.trust < 15) c.push(['r', '想解約']); else if (h.trust < 35) c.push(['o', '不太信你']); else if (h.trust > 70) c.push(['g', '信任你']);
  if (h.health < 40) c.push(['r', '身體很差']); else if (h.health < 65) c.push(['o', '身體欠佳']);
  if (h.bedDays > 0) c.push(['o', '受傷']);
  h.perks.filter(p => PERKS[p].bad).forEach(p => c.push(['o', PERKS[p].n + (p === 'lame' && h.aid ? `（${['', '拐杖', '義足'][h.aid]}）` : '')]));
  if (h.wallet < 10) c.push(['o', '沒錢了']);
  if (h.jailed) c.push(['r', '服刑中']); if (h.wanted) c.push(['r', '通緝中']); if (h.record) c.push(['o', '有前科']); if (h.addict) c.push(['r', '魔藥成癮']);
  if (h.reform) c.push(['g', h.reform.st === 2 ? '改過・穩定期' : '想改過']); else if ((h.vice || 0) >= 2 && h.trust >= 40) c.push(['o', VICE_N[h.vice]]);
  c.push(['', `${TRAITS[h.trait].n}・${TRAITS[h.trait2].n}`]);
  return c;
}
function renderAlerts(){
  const h = H(), a = [];
  if (cloud.remote && (cloud.remote.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cloud.remote.gen !== S.gen || cloud.remote.day !== S.day)) a.push(['r', '雲端有比較新的存檔', 'set', 'set']);
  if (S.gold < 0) a.push(['r', `事務所的錢不夠 ${fmt(S.gold)}`, 'office', 'main']);
  if (typeof payAll === 'function') { const n = payNeed(), ow = Math.round((S.pay && S.pay.g === S.gen && S.pay.owe) || 0); if (monEnd() && n > 0 && payCan() < n) a.push(['r', `月底要發勇者薪酬 ${fmt(n)}，錢不夠`, 'pay', '', '金幣']); else if (ow > 0 && !['dead', 'retired', 'left'].includes(h.act)) a.push(['r', `還欠${h.name}薪酬 ${fmt(ow)}，${bedM(h) ? '養好傷再補' : '月底先補'}`, 'pay', '', '金幣']); }   /* 89-7：欠著就一直留一條，補完才不見 */   // §G2-薪 v22.84（開發者 12/20「全做」）：最後一週錢不夠發，鈴鐺提醒
  const due = S.agTasks.filter(o => o.until - S.day <= 2).length + S.queue.filter(it => it.until && it.until - S.day <= 1).length;
  if (due) a.push(['r', `${due} 個任務快到期`, 'quest', 'due']);
  if (typeof stvWait === 'function') stvList().forEach(k => a.push(['', `${stvWho(k)}有事找你`, stvAt(k) === 'office' ? 'stvO' : 'stv', '', stvWho(k) === h.name ? '說話' : k === 'mer' ? '商隊' : k === 'under' ? '情報站' : k === 'out' ? '月亮' : k === 'noble' ? '金牌' : k === 'guild' ? '任務' : '鐵匠'])); if (typeof stvDq === 'function' && stvDq()) a.push(['', `${h.name}有事要跟你說`, 'stq', '', '說話']);   // §故-2-3-演
  if (h.offMis) a.push(['', `「${h.offMis.o.n}」先放著，${h.visit > 0 ? pron(h) + '回來就接著做' : h.bedDays > 0 ? pron(h) + '好了就接著做' : '下週接著做'}`, 'quest', 'queue']);   // v21.92
  if (!S.queue.length && !['dead', 'retired', 'left'].includes(h.act)) a.push(['', h.act === 'mission' && h.mission ? '這件做完之後還沒排' : '排程是空的', 'quest', 'queue']);   // v21.46（錯 AI）：剛排的那件正在做，不寫「空的」
  else if (S.queue.length) a.push(['g', `排了 ${S.queue.length} 件（最多 ${Q_MAX} 件）：下一個「${S.queue[0].n}」`, 'quest', 'queue']);
  if (false && 11 - S.day % 12 + 1 <= 3) a.push(['r', `年度配額 ${yr().mis}/${quotaNeed()}，剩 ${11 - S.day % 12 + 1} 個月`, 'quest', 'queue']);
  if (S.contract && S.contract.done < S.contract.need && S.contract.until - S.day <= 3) a.push(['r', `代言合約 ${S.contract.done}/${S.contract.need}，剩 ${S.contract.until - S.day} 個月`, 'quest', 'queue']);

  (S.bizBack || []).forEach(e => a.push(['r', `帶回的案子：${e.c.n.replace(/^[^：]*：/, '')}（剩 ${Math.max(0, e.until - S.day)} 個月決定）`, 'quest', 'biz']));   // v19.9
  if ((S.po || []).some(c => c.until - S.day <= 1)) a.push(['r', '商會採購單快到期', 'quest', 'biz']);
  if (typeof cbShutOk === 'function' && cbShutOk()) a.push(['', '王都分部可以重新開門', 'quest', 'biz']);   // §A2-5-1：關著、金庫扣掉薪酬還夠補房租
  if (S.mt && S.mt.caravan) a.push(['g', '商隊來了', 'hero', 'caravan']);   /* v21.09：跳到 商店 › 商隊 */
  if (S.mt && S.mt.elite) a.push(['', `${ZONES[S.mt.elite.z].n}有遊蕩的精英怪`, 'map', S.mt.elite.z]);
  if (typeof gateOn === 'function') { const gz = [0, 1, 2, 3, 4, 5].find(gateOn); if (gz != null) a.push(['', `${ZONES[gz].n}的守門在等${h.name}`, 'gate', gz]); }   // v21.26：守門自己一條，點了打開守門的說明
  if (h.wish) a.push(['', `心願：${h.wish.n.replace(/^想/, '')}（剩 ${Math.max(0, h.wish.until - S.day)} 個月）`, 'hero', 'state']);
  { const mo = S.day % 12, E = [[(h.born + 11) % 12, `${h.name}的生日`, '心願']];   // v22.10（開發者 12/15「依建議」）：提醒行程（原本助理做的）改由鈴鐺：前一個月、當月各一條，點了看排程
    if (typeof g5Todo === 'function') { const t = g5Todo(); if (t) a.push(t); }   // §中-2：他想吃的那道菜（grass5.js）
    if (typeof horseOk === 'function' && horseOk(h)) E.push([4, '賽馬大會', '馬']); if (stageOf() >= 3) E.push([10, '拍賣會', '金幣']);
    if (h.lv >= 3 && typeof monthsToTour === 'function') { const t = monthsToTour(7); if (t <= 1) E.push([(mo + t) % 12, '武鬥大會報名', '對手']); }
    E.forEach(([m, t, ic]) => { const d = (m - mo + 12) % 12; if (d === 1) a.push(['', `下個月：${t}`, 'quest', 'queue', ic, 'e']); else if (!d) a.push(['', `這個月：${t}`, 'quest', 'queue', ic, 'e']); }); }
  if ($('dQuest').classList.contains('on') && S.agTasks.length) a.push(['', `新的事務所任務 ${S.agTasks.length}`, 'quest', 'ag']);
  const up = facUp();   // 跟選單「事務所」的數字同一個算法
  if (up.length) a.push(['g', `有設施可以升級`, 'office', 'fac9']);
  for (let i = a.length - 1; i >= 0; i--) { const x = a[i]; if (!x[3] || x[2] === 'map') continue; const k = mbFind(x[2], sheetFix(x[2], x[3])); if (k && !featOn(k)) a.splice(i, 1); }   // v21.09：功能還沒開放，就不提醒（點了只會跳「還沒開放」）
  const key = a.map(x => x[1]).join('|') + '#' + (S.news || []).length;
  if (key === renderAlerts.k) return; renderAlerts.k = key;
  // v19.30（定案草圖 07-02 待辦）：鈴鐺下面掉下一張清單，分三段（要你決定粉紅、快到期黃、好消息綠），每條小圖示＋右邊剩幾天小牌
  const sec = x => x[5] ? x[5] : /帶回的案子|應徵|考核|雲端|錢不夠|還欠|排程是空|新的事務所任務/.test(x[1]) ? 'd' : /快到期|剩 \d+ ?(個月|天)|心願|代言/.test(x[1]) ? 'w' : x[0] === 'g' || /精英怪|商隊/.test(x[1]) ? 'g' : 'd';
  const SEC = [['d', '要你決定', '驚嘆'], ['w', '快到期', '時間'], ['e', '接下來的行程', '時間'], ['g', '好消息', '打勾']];
  const nTodo = a.filter(x => ['d', 'w'].includes(sec(x))).length;   // v22.23（新手試玩 12/16「全修」⑦）：鈴鐺的數字只算要你決定、快到期的；好消息、接下來的行程不算（原本開場就一直掛著 1）
  $('alerts').innerHTML = `<div class="alh"><b>待辦（${nTodo} 件）</b><small>點一條直接去那裡</small><button class="alx" data-alx="1" aria-label="關閉">✕</button></div>` + (nTodo ? '' : '<div class="f14 mu" style="padding:6px 10px">現在沒有要你處理的事</div>') + SEC.map(([k, n, ic]) => { const L = a.map((x, i) => [x, i]).filter(([x]) => sec(x) === k); if (!L.length) return '';
    return `<div class="als">${n}</div>` + L.map(([x, i]) => { const m = x[1].match(/[（(]?剩 ?(\d+) ?(個月|天|週)[^）)]*[）)]?/), t = m ? x[1].replace(m[0], '').trim() : x[1];
      return `<button class="al al${k}" data-al="${i}"><span class="ali">${x[4] && x[4][0] === '<' ? x[4] : IC(x[4] || ic, 2)}</span><span class="alt">${esc(t)}</span>${m ? `<span class="alb">剩 ${m[1]} ${m[2]}</span>` : ''}</button>`; }).join(''); }).join('') + `<div class="als">村子近況</div><button class="al alg" data-news="1"><span class="ali">${IC('近況', 2)}</span><span class="alt">${esc(((S.news || []).slice(-1)[0] || { t:'最近很平靜' }).t)}</span><span class="alb">看全部 ›</span></button>`;   // v21.09：選單「事務所 › 動態」搬來這裡
  const bn = $('bellN'), urg = a.some(x => x[0] === 'r'); bn.textContent = nTodo; bn.className = nTodo ? 'on' + (urg ? ' r' : '') : '';
  { const xb = $('alerts').querySelector('[data-alx]'); if (xb) xb.onclick = e => { e.stopPropagation(); $('alerts').classList.remove('open'); $('bell').classList.remove('open'); }; }   // v22.73（AI 試跑 v22.72 第 1 條，開發者 12/19「修」）：待辦右上多一顆 ✕
  if (typeof alFit === 'function') alFit();
  { const nb = $('alerts').querySelector('[data-news]'); if (nb) nb.onclick = () => { $('alerts').classList.remove('open'); $('bell').classList.remove('open'); newsPop(); }; }
  $('alerts').querySelectorAll('[data-al]').forEach(b => b.onclick = () => { const x = a[+b.dataset.al]; $('alerts').classList.remove('open'); $('bell').classList.remove('open'); if (x[2] === 'stv' || x[2] === 'stvO') stvSee(x[2] === 'stv' ? 'smith' : 'office'); else if (x[2] === 'stq') stvAskNow(); else if (x[2] === 'dish') openTalkMenu(1); else if (x[2] === 'caravan') openCaravan(); else if (x[2] === 'pay') openPop(`<div class="f16">${bedM(H()) ? '還欠' : '月底要發'} ${gIC(fmt(payNeed() || Math.round((S.pay && S.pay.owe) || 0)))}，現在有 ${gIC(fmt(S.gold))}，要先留維護費 ${gIC(fmt(upkeep()))}<span${TIPA('問號', '錢不夠會怎樣', '月底先付維護費，剩下的拿來發薪。先發多少算多少，欠的下個月補。欠薪他會不開心，連欠兩個月會不肯出門，別家也會來挖角。')}>${IC('問號', 2)}</span></div>`, '勇者薪酬', '金幣'); else if (x[2] === 'gate') gatePop(x[3]); else if (x[2] === 'map') { if (typeof gateOn === 'function' && gateOn(x[3])) gatePop(x[3]); else if (typeof elitePop === 'function') elitePop(x[3]); } else { if (x[3] === 'due') qTop(); openSheet(x[2], x[3]); } });
}
const FXM = { s:null, g:0, f:0, ga:0, fa:0, t:0, rg:0, roll:null };   // v17.29：金庫、名聲變多時在勇者頭上跳字（攢一下再跳，避免太吵）
function fxMoney(){
  if (FXM.s !== S) { FXM.s = S; FXM.g = S.gold; FXM.f = S.fame; FXM.ga = FXM.fa = FXM.rg = 0; FXM.roll = null; FXM.neg = FXM.cx = 0; return; }
  if (goldHold()) { FXM.cx = 1; return; }   // §E2-3-1、§E4：箱子還沒開、槌子還沒敲完，錢先不跳（開了再一起比）
  const g0 = FXM.g, dg = S.gold - g0, df = Math.round(S.fame) - Math.round(FXM.f); FXM.g = S.gold; FXM.f = S.fame;
  const resOn = typeof RES !== 'undefined' && RES && !RES.mini && performance.now() - RES.t < 4200;   /* 看橫幅出來多久，不靠地圖去清（大事整頁蓋住時地圖不畫） */   // v22.66（12/18 決定 12）：委託完成橫幅還在就先攢著，收掉才飄
  if (FXM.cx) { FXM.cx = 0; if (dg > 0 && !resOn && !(FXM.rg > 0)) goldRoll(g0, S.gold); }   // §G2-薪 v23.14（細跑第 33 條，方絢 12/23 選「從欠的數字慢慢往上數」）：箱子打開，左上的錢從原本的數字往上滾（欠錢就從負的開始）
  if (dg > 0) { if (resOn) { if (!FXM.rg) FXM.neg = g0 < 0; FXM.rg += dg; } else FXM.ga += dg; } if (df > 0) FXM.fa += df;
  if (!resOn && FXM.rg > 0) { goldFloat(FXM.rg); FXM.rg = 0; }   // §G2-薪 v22.92（方絢 12/20「錢應該飄在事務所的金錢旁邊」，指委託完成之後）：委託報酬飄在左上事務所的錢旁邊，不在他頭上
  const now = performance.now(); if (resOn || TURN && TURN.ph === 'lv' /* §F4-序：升級布條演完才飄 */ || now - FXM.t < 1200 || (typeof HFX !== 'undefined' && HFX && HFX.kill && now - HFX.t < 480)) return; FXM.t = now;   // v17.35：打怪的錢等怪物倒下才跳
  if (FXM.ga >= 1) fxPop(`+${fmt(FXM.ga)} 金`, 'gold'); if (FXM.fa >= 1) fxPop(`+${fmt(FXM.fa)} ★`, 'fame'); FXM.ga = FXM.fa = 0;
}
// §G2-薪 v22.92：左上事務所的錢：委託橫幅還在時數字先停在舊的；橫幅收掉，旁邊彈出「金幣 +N」往上飄、數字 0.7 秒滾到新的、最後彈一下
const goldHold = () => (typeof CX_ON !== 'undefined' && CX_ON || typeof AUC_W !== 'undefined' && AUC_W) && $('mission').classList.contains('on');   // 結果還沒揭曉：錢先不動
function goldShown(){ if (goldHold() && FXM.s === S) return FXM.neg || FXM.g < 0 ? FXM.g - FXM.rg : Math.max(0, FXM.g - FXM.rg); /* §E2-3-1：箱子還沒開，左上的錢停在舊的（v23.14 細跑第 33 條：欠錢時照樣寫欠多少，不變成 0） */ const r = FXM.roll; if (r) { const k = (performance.now() - r.t0) / (r.ms || 700); if (k < 1) return Math.round(r.a + (r.b - r.a) * (1 - Math.pow(1 - Math.max(0, k), 2))); FXM.roll = null; } return S.gold - FXM.rg >= 0 || (FXM.neg && FXM.rg > 0) ? S.gold - FXM.rg : S.gold; }
function goldRoll(a, b, ms){ const g = $('gold'); if (!g || (typeof pref !== 'undefined' && !pref.fx)) return; FXM.roll = { a, b, ms, t0:performance.now() };
  const tick = () => { g.textContent = fmt(goldShown()); if (FXM.roll) requestAnimationFrame(tick); }; tick(); }   // 數字一格一格滾（renderTop 那行每半秒才更新一次）
function goldFloat(n){
  const g = $('gold'); if (!g) return; if (typeof popMark === 'function') popMark(); const b = S.gold - (FXM.rg - n);
  if (typeof pref !== 'undefined' && !pref.fx) return;   // 跟設定裡的「互動飄字」一起開關：關掉就直接換成新數字
  goldRoll(FXM.neg || b - n >= 0 ? b - n : b, b);   // 沒欠錢、橫幅期間又花掉的：不從負的滾上來
  const box = g.parentNode; box.querySelectorAll('.gfl').forEach(x => x.remove());
  const f = document.createElement('span'); f.className = 'gfl'; f.innerHTML = `${IC('金幣', 1)}<b>+${fmt(n)}</b>`; f.style.left = (g.offsetLeft + g.offsetWidth + 3) + 'px'; box.appendChild(f);
  setTimeout(() => f.remove(), 1800);
  setTimeout(() => { g.classList.remove('pwbump'); void g.offsetWidth; g.classList.add('pwbump'); }, 700);
}
let devShow = 0, devTap = 0, trLast = null;
function renderTop(){
  const h = H(); renderAlerts(); fxMoney();
  updBadges(h);
  $('gold').textContent = fmt(goldShown()); $('gold').classList.toggle('neg', goldShown() < 0);   /* 89-6：負的寫紅字 */
  $('fame').textContent = fmt(Math.round(S.fame));
  // §G2-薪 v22.84（開發者 12/20 選「左上不放，只在月結看」）：左上不寫勇者薪酬（原本那行信任條也拿掉了），錢不夠發時最後一週提醒一次、月結卡列在支出裡
  if ($('trB')) { const tv = Math.round(clamp(h.trust || 0, 0, 100)), now = performance.now();   // v21.07（評語 5，草圖 A）：信任條；變了就在旁邊跳 +3／-2 一下
    if (trLast == null || trLast.gen !== S.gen) trLast = { v:tv, gen:S.gen, t:0, d:0 }; else if (tv !== trLast.v) { trLast.d = tv - trLast.v; trLast.v = tv; trLast.t = now; }
    $('trB').style.width = tv + '%'; $('trN').textContent = tv; const sd = trLast.d && now - trLast.t < 2500 ? trLast.d : 0, e = $('trD');
    e.textContent = sd ? (sd > 0 ? '+' : '') + sd : ''; e.className = sd > 0 ? 'up' : sd < 0 ? 'dn' : ''; if (sd) setTimeout(() => { try { renderTop(); } catch (er) {} }, 2600); }
  setH($('bars'), [['體力', h.sta, '#43c878']].map(([n, v, c]) => `<span class="bi"${TIPA(n)}>${IC(n, 1)}<i><b style="width:${Math.round(clamp(v / (typeof staMax === 'function' ? staMax(h) : 100) * 100, 0, 100))}%;background:${c}"></b></i></span>`).join(''));
  { const hr = hourOf(), H24 = Math.floor(hr) % 24, mo = S.day % 12;   // v19.0：資訊牌（K2-4）：季節＋月、錢、天氣・時段
    { const dh = `<span>${Math.floor(S.day / 12) + 1}年${mo + 1}月・${wkOf() + 1}週</span><span class="wxI">${IC({ rain:'雨', snow:'雪', storm:'颱風' }[S.weather] || '晴', .75)}</span><span class="dtT">${clock24(hr)}</span>`, de = $('date'); if (de.dataset.k !== dh) { de.dataset.k = dh; de.innerHTML = dh; } }   // §K2-7 v22.84（開發者 12/20 選「第一行天氣後面」）：日期、天氣、時間一行   // §K2-7 v22.84（開發者 12/20「不用加第」）   // v21.28：拿掉上中下旬，改寫第幾週   // v21.07（評語 4 甲）：一個白天黑夜＝一個月，用上中下旬讓人感覺月份在走   // v20.76（開發者 12/7 檢查清單 A6「要顯示ＸＸ年ＸＸ月」）：季節移到天氣前面
    $('wx').textContent = '';   // §K2-7 v22.84（開發者 12/20「不用顯示季節」）：天氣改成第一行的小圖，季節不寫   // v21.97（開發者 12/15「統一顯示 24 小時制」）：原本寫早上／下午／晚上   // v20.99（12/8 試跑：半夜寫「中午」）：0～5 點原本掉到「中午」
    if (typeof drawMe === 'function') drawMe($('meFace')); }
  const mk0 = menuMul(), sp = !S.paused && mk0 < 1 ? (mk0 ? '慢' : '停') : S.speed > 1 ? '×' + S.speed : '';
  { const e = $('shSl'), on = !!sheetT && !S.paused && mk0 < 1; if (e) { e.hidden = !on; if (on) { { const tx = mk0 ? '變慢' : '停住'; if (e._t !== tx) { e._t = tx; e.innerHTML = IC('時間', 2); e.setAttribute('aria-label', mk0 ? '時間變慢中，點一下看說明' : '時間停住，點一下看說明'); }   /* v23.14（細跑第 24 條，方絢 12/23 選「只留時鐘圖示」）：原本寫「變慢？」，點了才說明 */   /* 第二階段試跑，方絢 12/22「可以」：原本五個字，蓋住三個字的頁名 */ }   /* v22.83（AI 試跑 v22.80 問了 7 次）：後面加問號，看得出可以點 */ e.onclick = () => toast(mk0 ? '選單開著時，時間走得比較慢。關掉選單就恢復。' : '選單開著時，時間先停住。關掉選單就恢復。'); } } }   // v22.80（AI 試跑：排程頁開著時間變慢，新手以為壞了）：頁面上面寫出來，點了說一句
  setH($('bSpeed'), IC('快轉', 2) + (sp ? `<small>${sp}</small>` : '')); setH($('bPause'), IC(S.paused ? '播放' : '暫停', 2)); $('bPause').classList.toggle('on', !!S.paused);
  $('hname').textContent = h.name;
  $('hsub').textContent = `Lv${h.lv}`;
  let at0 = (LFE && legTxt(h) ? legTxt(h) /* 村子裡正在演的那一段：寫他在做的事，不寫演之前在哪 */ : tourRound() >= 0 ? tourTxt() : typeof wrTxt === 'function' && wrTxt(h) ? wrTxt(h) /* §I7-15 v23.07：道別那幾秒 */ : typeof owTxt === 'function' && owTxt(h) ? owTxt(h) /* §H9-1a：來找你，你剛出門 */ : vMeet() ? '受了重傷，等人擡擔架來接' : typeof gpMornTxt === 'function' && gpMornTxt() ? gpMornTxt() : vCarry() ? (bedPlace(h) === 'home' ? '受了傷，被擡回家' : '受了傷，被擡去診所') : typeof bigAt === 'function' && bigAt(h) ? '在事務所門口，有事想跟你說' : typeof ltrAt === 'function' && ltrAt(h) ? '在事務所門口，有信想請你寄' : legTxt(h) ? legTxt(h) : vWalkTxt(h) ? vWalkTxt(h) : errOn(h) ? (errGoal(h) === 'office' ? '在事務所拿藥水' : '在商店買東西') : gjOn(h) ? gjTxt(h) : routineTxt(h) ? routineTxt(h) : lzTxt(h) ? lzTxt(h) : mPhase(h) && mPhase(h) !== 'work' && mPhase(h) !== 'slot' ? mTxt(h) : sleeping() ? (h.act === 'drink' ? (youth(h) ? '吃太飽，在酒館的椅子上睡著了' : '喝醉了，在酒館趴著睡') : '在家睡覺') : hourOf() >= 18.5 && ['idle', 'home'].includes(h.act) ? '晚上在村子裡放鬆' : ACT_TXT(h));
  if (typeof otOn === 'function' && otOn(h) && !otMealPh(h)) at0 += '（加班中）';   // v22.42
  if (['idle', 'rest', 'home', 'slack', 'drink', 'train', 'strike', 'side'].includes(h.act) && heroMap(h) !== 'vil' && !legTxt(h) && tourRound() < 0) at0 = '回村子的路上';   // v18.10：收工後人還在野外，不寫「在村子裡閒晃」「在家休息」
  if (mPhase(h) === 'work' && SCN && !SCN.off) { const c = scnCnt(); if (c && !at0.includes(c)) at0 += ' · ' + c; }   // v18.53：任務那行已經有進度就不再加   // v17.9：進度數字
  { const z = h.act === 'hunt' && h.zone >= 0 ? h.zone : -1, m = h.act === 'mission' && h.mission ? h.mission : null, at = at0; let extra = '';
    // v22.28（開發者 12/16「黃條不用顯示」）：狀態列後面那條委託時間進度拿掉
    { let me = $('meRow'); const o = S.agOut; if (!me) { me = document.createElement('div'); me.className = 'act'; me.id = 'meRow'; me.innerHTML = '<span class="pb" id="mew"><i class="hdot me"></i><span id="meT"></span></span>'; $('tcol').insertBefore(me, $('actRow')); }   // v19.36（定案草圖 02-08 二）：你出門時，資訊牌下面多一條「你：在哪做什麼」
      me.hidden = true; if (typeof meSetup === 'function') meSetup(); if (o && typeof BIZ !== 'undefined') $('meT').textContent = agName() + '：' + (o.k === 'class' ? `上課：${AG_CLASS[o.sk]}` : `${BIZ[o.k].n}・${BIZ_ACT[o.a]}`); }
    { const pt = typeof pipTxt === 'function' ? pipTxt(h) : ''; setH($('act'), S.needPick ? '還沒簽勇者' /* v22.84（Duet 五局：還在「你是誰」就寫了別的勇者名字） */ : esc(h.name) + '：' + esc(pt || at) + (pt ? '' : extra)); } setH($('actI'), IC(actIc(h, at), 2)); $('ztag').style.display = 'none'; }   // v20.85：屋內大畫面時寫在做什麼（原本小窗下面那行）   // v19.39（開發者 12/6 02:00）：寫勇者名字
  drawFace($('face'), undefined, true);   // 表情泡泡放頭像右上角，不蓋臉
  if (typeof renderCaps === 'function') renderCaps();
  if (typeof bigTick === 'function') try { bigTick(); } catch (e) { console.error(e); }
  if (typeof procTick === 'function') procTick();
}
let feedN = 0;
const FF = [['hero', '對話', '說話'], ['ev', '動態', '驚嘆'], ['mail', '信', '近況']];   // v19.2：紀錄三個小標籤（K4-5c 甲）   // v17.58：篩選只放圖示
const isMail = m => /信/.test(m.g || '') && m.g !== '信任';   // §K（第三階段清單第 3 條，方絢 12/22「可以」）：「信任」淡掉的通知不是信，放動態
const ffOk = m => { const f = ['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero'; return f === 'hero' ? m.k === 'hero' || m.k === 'me' || m.k === 'big' || m.k === 'npc' || !!m.see : f === 'mail' ? isMail(m) : m.k.startsWith('ev') && !isMail(m); };
const bigOpenSet = new Set(); const evOpen = new Set(), evKey = m => m.d + '|' + (m.w != null ? m.w : '') + '|' + m.hr + '|' + (m.t || '');   // 動態頁（草圖甲）點開的那幾筆
// v19.36（定案草圖 07-03 甲、07-04 甲）：動態一件一格，左邊圖示照是什麼事
function evIcon(m){ const g = (m.g || '') + (m.t || ''), h = H();
  if (/魔王/.test(m.g || '') && !/魔王城/.test(m.g || '') && typeof BOSSART !== 'undefined') return BOSSART.pic(/深淵/.test(g) ? 'abyss' : /復活|攻村|再臨|破壞/.test(g) ? 'bonekingrv' : 'boneking');   // §C3
  if (/強敵|魔王|精英|打倒/.test(m.g || '') && typeof monPic === 'function') { const z = h && h.zone >= 0 ? h.zone : 0; return monPic(z, 0, true, 28); }
  const k = /改變|心裡話|個性|謹慎|好勝/.test(g) ? '心情' : /金|錢|收入|報酬|醫藥費|收支|薪水/.test(m.g || '') ? '金幣' : /朋友|交情|人際|戀|婚/.test(m.g || '') ? '人際' : /助理|加工|鐵匠|素材|打造|強化/.test(m.g || '') ? '鐵匠'
    : /前代|歷代|祝賀|坐坐/.test(m.g || '') ? '歷代' : /名聲|口碑|醜聞/.test(m.g || '') ? '名聲' : /寶|禮物/.test(m.g || '') ? '寶物' : /受傷|生病|病|傷/.test(m.g || '') ? '生病' : /good/.test(m.k) ? '打勾' : '驚嘆';
  return IC(k, 2); }
const mailWho = m => { const t = m.t || '', w = t.match(/^(.+?)(?:寄來|從|留了|寫給家裡)/); return w ? w[1] : (m.g || '信'); };
const mailQ = m => { const q = (m.t || '').match(/「([\s\S]*)」/); return q ? q[1] : (m.t || ''); };
// §K2-10（方絢 12/23「不用在訊息列顯示全部的信內容」）：下方訊息列只寫誰寄了信，信的全文在紀錄「信」那頁點開看
//   回答完補進來的那句也一樣：孩子的信（kid.js kidAskNow）只留前半句，村裡寄到分部的信（both.js cbMailAsk）寫「寄了一封信來」；全文留在「信」或「對話」頁
const mailLine = m => { const t = m.t || ''; if (m.k === 'hero') return t.replace(/^([\s\S]*?。)信上寫：「[\s\S]*$/, '$1'); if (m.k === 'npc') return /^信上(寫：「|說，)/.test(t) ? '寄了一封信來' : t; if (!isMail(m) || !/「/.test(t)) return t; const s = t.replace(/[：:]?「[\s\S]*$/, ''); return s.endsWith('寫給家裡') ? s.slice(0, -4) + '寫了一封信給家裡' : s.endsWith('寄來') ? s + '一封信' : s || t; };
function mailOpen(i){ const m = S.msgs[i]; if (!m) return; m.rd = 1; const who = mailWho(m).replace(/（.*?）/, ''), lines = mailQ(m).split(/(?<=[，。！？])/).filter(Boolean).reduce((a, x) => { if (a.length && (a[a.length - 1] + x).length <= 15) a[a.length - 1] += x; else a.push(x); return a; }, []);   // 點一封信：攤開一張信紙（定案草圖 07-03 甲：信），點一下收起
  let d = $('ltrov'); if (!d) { d = document.createElement('div'); d.id = 'ltrov'; $('chat').appendChild(d); d.onclick = () => d.remove(); }
  d.innerHTML = `<div class="ltr${m.home ? ' kraft' : ''}"><b class="ltt">${esc(who)}${m.home ? '寫給家裡' : ''}的信</b>${m.home ? '<i class="stamp" aria-hidden="true"></i>' : ''}<div class="ltl">${m.to ? esc(m.to) : esc(agName()) + '老闆'}：</div>${lines.map(l => `<div class="ltl">${esc(l)}</div>`).join('')}<div class="ltl lts">${esc(who)}</div>${kidCanR(m) ? `<div class="ltk"><small>要${esc(H().name)}回一句嗎？</small>${KID_R.map((r, i) => `<button class="pb" data-kr="${i}">${esc(r[0])}</button>`).join('')}</div>` : m.ra ? `<div class="ltk"><small>回信：${esc(m.ra)}</small></div>` : ''}</div>`;
  d.querySelectorAll('[data-kr]').forEach(b => b.onclick = e => { e.stopPropagation(); d.remove(); kidReply(m, +b.dataset.kr); }); renderFeed(); }
// §K2-10
// §K4-0 v22.83（AI 試跑 v22.80 第 47～51、101～103 步：傷好了還掛「要躺到第 2 週」、人睡了還停著吃飯的對話）：最後一句過了 3 小時（或換週了），下方那條改成一行「最近沒有新的話」
const CLO = { k:0 }, clineOld = m => !!m && ((m.w != null ? m.w !== dk() : m.d !== S.day) || (m.hr != null && hourOf() - m.hr >= 3));
function renderFeed(){
  const f = $('feed');
  setH($('ff'), FF.map(([k, n, ic]) => `<button class="pb fbtn${(['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero') === k ? ' g' : ''}${k === 'mail' && S.msgs.some(m => isMail(m) && !m.rd) ? ' nw' : ''}" data-ff="${k}" aria-label="${n}"><b>${n}</b></button>`).join(''));
  $('ff').querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { S.feedF = b.dataset.ff; renderFeed(); f.scrollTop = S.feedF === 'hero' ? f.scrollHeight : 0; });   // v19.79：對話從最下面（最新）看起
  const h = H(), FFk = ['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero', all = S.msgs.map((m, i) => Object.assign({ i }, m)).filter(m => !gwHeld(S.msgs[m.i])).filter(ffOk).slice(-60);
  { let lw = null, lh = null; all.forEach(m => { if (typeof m.w === 'number') { lw = m.w; lh = m.hr; } else { m._w = lw != null && Math.floor(lw / WK) === m.d ? lw : m.d * WK; if (m.hr == null) m.hr = lh; } }); }   // 檢查員 v23.04：別人說的話 m.w 存的是說話的人，不是第幾週 → 跟著前一則的週
  const msgW = m => typeof m.w === 'number' ? m.w : (m._w ?? m.d * WK);
  if (FFk === 'hero') all.sort((a, b) => (msgW(a) - msgW(b)) || (a.hr == null || b.hr == null ? 0 : a.hr - b.hr) || a.i - b.i);   // §K總 v23.04（方絢 12/21，Duet v23.03 第 1、5 局：「18:30」排在「17:00」前面）：對話照第幾週、幾點排
  const wkLab = m => { const w = msgW(m); return `${Math.floor(w / WK) % 12 + 1}月${w % WK + 1}週`; };   // 同上：標頭寫第幾週
  const per = m => m.hr == null ? '' : clockTxt(m.hr).split(' ')[0], when = m => m.d !== S.day ? (S.day - m.d === 1 ? '上個月' : typeof ym === 'function' ? ym(m.d) : '') : (m.hr == null ? '' : clock24(m.hr));   // v21.97：今天的寫 24 小時制時間；per 只拿來分段
  let html = '';
  if (FFk === 'hero') {   // 對話：同一段（同一天、同時段、同地點）照先後；v19.79（開發者 12/6「對話應該是最下面是最新的，像 LINE 一樣」）段和段也照先後，最新的在最下面
    const segs = []; let cur = null;
    all.forEach(m => { if (m.bg && m.k !== 'big') { const c = segs.length ? segs[segs.length - 1] : null; if (c && c.big === m.bg) c.L.push(m); return; }
      const key = msgW(m) + '|' + per(m) + '|' + (m.loc || ''); if (m.k === 'big') { cur = { key:'big' + m.id, head:m, L:[m], big:m.id }; segs.push(cur); cur = null; return; }
      if (!cur || cur.key !== key) { cur = { key, head:m, L:[] }; segs.push(cur); } cur.L.push(m); });
    const youSaid = id => { const L = S.msgs.filter(x => x.bg === id && x.k === 'me'); return L.length ? L[L.length - 1].o || L[L.length - 1].t : ''; };   // v20.89：寫原本的選項（訊息列裡是加了語助詞的說法）
    const row = m => m.k === 'sys' ? `<div class="mdiv">${esc(m.t.replace(/^（([\s\S]*)）$/, '$1'))}</div>`   /* 12/16 試跑：原本只要結尾是「）」就拿掉，「（60 金）」變成「（60 金」；改成前後都有括號才拿掉 */ : m.k === 'hero' ? `<div class="mrow"><span class="mav">${m.gen && m.gen !== (S.gen || 1) ? '' : pimg(h)}</span><div class="msg hero"><b class="cn">${esc(m.who || h.name)}</b>${esc(m.t)}</div></div>` : m.k === 'npc' ? `<div class="mrow"><span class="mav">${pimg(whoP(m.w))}</span><div class="msg hero"><b class="cn">${esc((m.w && m.w.n) || '')}</b>${esc(m.t)}</div></div>` : `<div class="msg me"><b class="cn">${esc(agName())}</b>${esc(m.t)}</div>`;   // v20.89（開發者 12/8 選甲）：名字不用「：」，小字放在框裡第一行（你說的話也有名字，像別人在跟你講話）　v20.85：別人說的話（村長、記者……）也有頭像名字
    let prevKey = null;
    html = (all.length ? '<div class="ffoot">往上滑看更早的日子</div>' : '') + segs.map(sg => { const m = sg.head, dk = msgW(m) + '|' + per(m) + '|' + (m.loc || ''), dv = dk !== prevKey ? `<div class="mdiv">— ${wkLab(m)}${m.hr == null ? '' : ' ' + clock24(m.hr)}${m.loc ? '・' + esc(m.loc) : ''} —</div>` : ''; prevKey = dk;
      if (sg.big) { const op = bigOpenSet.has(sg.big), ys = youSaid(sg.big);
        return dv + `<div class="msg bigc" data-big="${sg.big}" role="button" aria-expanded="${op}"><b>大事：${esc(bigOld(m.t))}　${op ? '收起' : '展開 ›'}</b><small>${ys ? `你選了「${esc(ys)}」` : '還沒談完'}</small></div>` + (op ? `<div class="bigl">${sg.L.slice(1).map(row).join('')}</div>` : ''); }
      return dv + sg.L.map(row).join(''); }).join('');
  } else if (FFk === 'ev') {
    // v22.00（開發者 12/15 選草圖甲，草圖/動態頁/草圖_動態頁_精簡甲乙.png）：照日期分段；左邊固定寬度的小籤，今天寫時間、以前寫種類；每筆一行，太長的結尾「…」，點了展開看完整的
    const isNow = m => m.w != null && m.w === dk(), dayH = m => isNow(m) ? '今天' : m.d === S.day ? '這個月' : S.day - m.d === 1 ? '上個月' : typeof ym === 'function' ? ym(m.d) : '';   // 一週＝一個白天黑夜＝遊戲裡的一天；舊存檔沒記週的算「這個月」
    let pd = null;
    html = all.slice().reverse().map(m => { const dh = dayH(m), hd = dh !== pd ? `<div class="evdh">${esc(dh)}</div>` : ''; pd = dh;
      const tg = isNow(m) && m.hr != null ? clock24(m.hr) : (m.g || '事件').slice(0, 4);
      return hd + `<div class="msg ${m.k} evbox evln${evOpen.has(evKey(m)) ? ' op' : ''}" data-evo="${esc(evKey(m))}"><span class="evtm">${esc(tg)}</span><div class="evb">${m.s ? `<span class="evs">${esc(m.s)}</span><span class="evf">${esc(m.t)}</span>` : esc(m.t)}</div><span class="evar" hidden>›</span></div>`; }).join('') + `<div class="ffoot">${esc(h.name)}做了什麼、變了什麼，都寫在這裡</div>`;
  } else {
    html = all.slice().reverse().map(m => `<div class="msg mailr${m.rd ? '' : ' nw'}" data-mail="${m.i}" role="button"><span class="evi">${IC('歷代', 2)}</span><div class="evc"><b>${esc(mailWho(m))}${m.rd ? '' : '<span class="mnew">新的</span>'}</b><small>「${esc(mailQ(m).length > 18 ? mailQ(m).slice(0, 18) + '…' : mailQ(m))}」</small></div></div>`).join('') || '<div class="ffoot">還沒有信</div>';
  }
  const nearEnd = f.scrollHeight - f.scrollTop - f.clientHeight < 60; f.innerHTML = html;
  f.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { const d = +b.dataset.big, st = f.scrollTop; bigOpenSet.has(d) ? bigOpenSet.delete(d) : bigOpenSet.add(d); renderFeed(); f.scrollTop = st; });
  f.querySelectorAll('[data-mail]').forEach(b => b.onclick = () => mailOpen(+b.dataset.mail));
  f.querySelectorAll('[data-evo]').forEach(b => { const t = b.querySelector('.evb'); if (b.querySelector('.evf') || b.classList.contains('op') || t.scrollWidth > t.clientWidth + 1) {   /* 有短句的一定可以點開看原句 */ b.classList.add('cut'); b.querySelector('.evar').hidden = false; b.setAttribute('role', 'button'); b.onclick = () => { const k = b.dataset.evo; b.classList.toggle('op') ? evOpen.add(k) : evOpen.delete(k); }; } });   // 展開的記住，新訊息進來重畫也不會收回去   // 動態草圖甲：有被切掉的才有 ›，點了展開／收起
  { const ok = m => m.k === 'hero' || m.k === 'me' || m.k === 'npc' || m.see || (m.k.startsWith('ev') && m.g !== '日記'), L3 = [], nw = S.msgs.length > (S.clineSeen || 0) && !$('app').classList.contains('chatx');   // v19.0：書籤上方留最近一句（K4-0）
    for (let i = S.msgs.length - 1; i >= 0 && L3.length < 3; i--) if (ok(S.msgs[i]) && !gwHeld(S.msgs[i])) L3.unshift(S.msgs[i]);
    if (clineOld(L3[L3.length - 1])) { setH($('cline'), `<div class="clr ev" style="opacity:.7"><span class="ct mu">— 最近沒有新的話・點這裡看紀錄 —</span></div>`); CLO.k = 1; } else { CLO.k = 0;   // v19.55（開發者 12/6 10:59、14:06）：最近三句，像 LINE——舊的在上、新的在最下面，每句看完整；經紀人的話靠右
    const row = (lm, i) => { const last = i === L3.length - 1, op = last ? 1 : i === L3.length - 2 ? .75 : .55, tail = last ? `<i class="cdot${nw ? ' on' : ''}"></i>${nw ? '<span class="tri"></span>' : '<span class="cpad"></span>'}` : '<span class="cpad"></span>';   /* v22.83（AI 試跑 v22.80 第 101～103 步）：看過了就不畫三角形，免得像「還有下一句」 */
      if (lm.k === 'me') return `<div class="clr me" style="opacity:${op}"><span class="cpad"></span><span class="ct"><b class="cn">${esc(agName())}</b>${esc(lm.t)}</span>${last ? tail : '<span class="cpad"></span>'}</div>`;   // v21.00：不是最後一句也在右邊留同樣寬的空，跟最後一句對齊
      if (lm.k === 'npc') return `<div class="clr" style="opacity:${op}"><span class="mav">${pimg(whoP(lm.w))}</span><span class="ct"><b class="cn">${esc((lm.w && lm.w.n) || '')}</b>${esc(mailLine(lm))}</span>${tail}</div>`;   // v20.85：別人說的話
      if (lm.k !== 'hero') return `<div class="clr ev" style="opacity:${op}"><span class="ct">— ${esc(lm.see ? lm.t.replace(/^（([\s\S]*)）$/, '$1') : mailLine(lm))} —</span>${last ? tail : ''}</div>`;   /* v22.52（法師試跑：「補了 3 瓶體力藥水（90 金」少右括號）：跟上面 213 行一樣，前後都有括號才拿掉 */   // v20.80：不是對話的事＝置中小字，不加框
      return `<div class="clr" style="opacity:${op}"><span class="mav">${lm.gen && lm.gen !== (S.gen || 1) ? '' : pimg(h)}</span><span class="ct"><b class="cn">${esc(lm.who || h.name)}</b>${esc(mailLine(lm))}</span>${tail}</div>`; };
    setH($('cline'), L3.length ? L3.map(row).join('') : `<div class="clr"><span class="ct mu">還沒有新的事</span><span class="tri"></span></div>`); } }
  if (S.msgs.length !== feedN) { if (FFk !== 'hero') f.scrollTop = 0; else if (nearEnd || !feedN) f.scrollTop = f.scrollHeight; }   // 動態、信：新的在上面；對話：新的在最下面（正在往上翻舊的就不拉下來）
  feedN = S.msgs.length;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
// v17.58：限時回答（拿掉「已讀不回」）。三個選項排一排，下面時鐘＋倒數條；時間到勇者自己決定（map.js qTick）
const qTot = q => qMs(q);
// v20.69（開發者 12/7「選項裡的括號也拿掉」）：選項最後的（…）：有數字的改成「・60 金」接在後面；其他說明（記成承諾、放棄沒報酬）不放在按鈕上，按下去才跳小字
// v21.14（開發者 12/9 手機截圖：剩 48 金還能選「只蓋柵欄（800 金）」，選了柵欄沒蓋也沒說）：要花錢的回答，錢不夠就灰掉、寫「錢不夠」
function optCost(t){ const m = String(t).match(/^花\s*([\d,]+)\s*金/) || String(t).match(/^付罰金\s*([\d,]+)/) || String(t).match(/([\d,]+)\s*金）?$/) || String(t).match(/（(?:事務所出\s*)?([\d,]+)）$/);   /* v21.92：「包大包的（事務所出 300）」也要認得出價錢 */ return m ? +m[1].replace(/,/g, '') : 0; }
// 問的那句寫了價錢（例：「可以拿去磨嗎？（80 金）」），第一個回答就是答應花錢的那個
const optPoor = (t, q, i) => { if (/^借高利貸/.test(t) || q && q.key === 'endorse' /* 代言喊價：是拿到的錢 */) return false;   /* §I4-4 方絢 12/23：1,500 是拿到的錢，不是要付的，原本被當成付錢變灰 */ const c = optCost(t) || (q && i === 0 && !/金/.test(t) ? optCost(q.text) : 0); return c > 0 && c > (S.gold || 0); };   // v21.17：不花錢的選項永遠不灰（錢是負的時候也一樣）
// §I7-5（方絢 12/23 看草圖選）：小問題的按鈕：說的話一行，價錢這種看得到的事實放下面小字
const OPT_SUB = { '先借你，從薪酬扣':['先借你', '之後從薪酬扣'], '好，回來吧（放棄，沒報酬）':['好，回來吧', '放棄，沒報酬'] };
function optBx(t){ if (OPT_SUB[t]) return OPT_SUB[t]; const m = String(t).match(/^([^（]+?)（([^（）]*\d[^（）]*)）$/); return m ? [m[1], /\d$/.test(m[2]) ? m[2] + ' 金' : m[2]] : [optTx(t)[0], '']; }
function optTx(t){ const m = String(t).match(/^([^（]+?)（([^（）]+)）$/); if (!m) return [t, '']; return /\d/.test(m[2]) ? [m[1] + '・' + m[2], ''] : [m[1], m[2]]; }
// v20.83（開發者 12/7 選「他停下、頭上冒！、說一句開場，選項才浮上來」）：他自己問的題，先「！」→ 開場一句 → 1.3 秒後才出選項（大事、劇場、旁白題照舊）
const QI = { q:null, t:0, line:'' }, QI_MS = 1300, QI_LINES = ['老闆，問你一下——', '欸，老闆——', '老闆，有件事……', '那個……老闆？', '老闆，你聽我說——'];
const qIntro = q => !!q && QI.q === q && performance.now() - QI.t < QI_MS;
function renderReplies(){
  if (MTURN === 2 && S.q && S.q.mt) return;   // §J5-序：換月那一刻先不畫，月結卡看完再問
  const r = $('replies'), bx = $('qbox'), h = H();
  r.className = ''; r.innerHTML = '';   // v20.85（開發者 12/8「現在的對話選項太佔畫面」選甲）：選項不再從訊息列上面浮起，改放進說話框
  if (S.q) {
    const q = S.q, w = typeof qWho === 'function' ? qWho(q) : null;
    { if (QI.q !== q) { QI.q = q; QI.t = -1e9; try { if (!offline && !BIG_Q.has(q.key) && !(typeof DR !== 'undefined' && DR)) { $('alerts').classList.remove('open'); $('bell').classList.remove('open'); if ($('app').classList.contains('chatx')) $('chX').click(); } } catch (e) {}   /* v21.26（試玩報告）：有人問你話時，待辦、紀錄自己收起來，不擋選項 */   // v20.85：別人來找你的，也先讓他走進經紀人列的圖裡，選項才出來
        if (!offline && (!q.text.startsWith('（') || (w && !w.hero && w.p)) && !BIG_Q.has(q.key) && !(typeof DR !== 'undefined' && DR)) { QI.t = performance.now(); QI.line = pick(QI_LINES); setTimeout(() => { try { if (S.q === q) renderReplies(); } catch (e) {} }, QI_MS + 30); } }
      if (qIntro(q)) { if (bx) { bx.hidden = true; bx.innerHTML = ''; } $('app').classList.remove('asking'); return; } }
    const sys0 = q.text.startsWith('（'), tot = qTot(q), rem = q.rem ?? tot, n = q.opts.length + 1, cols = n <= 3 ? n : 2;   /* 方絢 12/23：一排最多兩顆，「不說話」落單就自己一排；三顆以下照舊一排 */
    if (bx) { bx.className = 'qbox' + (w && w.p ? '' : ' np');
      const sd = q.key === 'story' && q.data ? q.data : null;   // v21.20（故-2-3 甲）：故事線現場提問：加「○○傳來訊息」和金色故事線標籤；他不肯的選項變灰
      bx.innerHTML = `${w && w.p ? `<span class="qbp">${pimg(w.p)}</span>` : ''}${w ? `<b class="qbn">${esc((w.t || '') + w.n)}${sd && w.hero ? '<small class="qbsm">傳來訊息</small>' : ''}</b>` : ''}${sd ? `<b class="qbst">${typeof stImg === 'function' ? stImg('名單', 14) : ''}${esc(sd.st)}</b>` : ''}<div class="qbt">${esc(sys0 ? q.text.replace(/^（|）$/g, '') : q.text)}</div>
        <div class="qbo${cols === 2 && n > 2 ? ' q2' : ''}" style="grid-template-columns:repeat(${cols}, minmax(0, 1fr))">${q.opts.map((o, i) => { const pr = optPoor(o, q, i), nr = sd && sd.no ? sd.no[sd.idx[i]] : ''; return `<button class="pb${pr || nr ? ' qpoor' : ''}" data-a="${i}" ${pr || nr ? 'disabled' : ''}><span>${esc(optBx(o)[0])}</span>${optBx(o)[1] && !pr ? `<small class="qs">${esc(optBx(o)[1])}</small>` : ''}${pr ? `<small>${optBx(o)[1] ? esc(optBx(o)[1]) + '・' : ''}錢不夠</small>` : nr ? `<small>${esc(nr)}</small>` : q.key === 'nego' && i === 1 ? '<small class="qs">那一週沒有收入</small>' /* 方絢 12/22（第二階段試跑第 18 條） */ : ''}</button>`; }).join('')}<button class="pb q0${cols === 2 && n % 2 ? ' qw' : ''}" data-a="-1">${q.key === 'hid' ? '回去看' : '不說話'}</button></div>
        <div class="qbtm"><i id="qBar" style="width:${rem / tot * 100}%"></i></div><b id="qCd" hidden></b>`;   // 開發者 12/8 選金黃按鈕、「不說話」淡灰；倒數變成框底一條細線
      bx.hidden = false;
      bx.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (q.key === 'hid' && typeof hidResume === 'function') { hidResume(q, +b.dataset.a); return; } /* §I7-13：回到整頁，選了就演結尾 */ const a = +b.dataset.a, nt = a >= 0 && q.opts[a] != null ? optTx(q.opts[a])[1] : ''; answer(a, a < 0); if (nt) toast(nt); }); }
    $('feed').scrollTop = $('feed').scrollHeight;
    evPage();
  } else if (bx) { bx.hidden = true; bx.innerHTML = ''; }
  $('app').classList.toggle('asking', !!S.q && !(bx && bx.hidden));
  if (typeof sheetT !== 'undefined' && sheetT) setTimeout(() => { try { sheetMax(); } catch (e) {} }, 0);   // v20.66：訊息列變高變矮時，面板底邊跟著動
}
$('tOpen').onclick = () => openTalkMenu();
if ($('bSet')) $('bSet').onclick = () => { if (sheetT === 'set') closeSheet(); else openSheet('set'); };
$('tcard').onclick = () => { if (byeDoor() && byeFree(1)) return S.meSh ? meShut(0) /* §K2-7-1：小窗收著先打開，看得到是誰 */ : byeTalk(); if (sheetT === 'agent') closeSheet(); else openSheet('agent'); };   // v19.9（經-4）：點你的小頭像看經紀人資料
$('cline').onclick = () => { $('chX').onclick(); const f = $('feed'); f.scrollTop = (['ev', 'mail'].includes(S.feedF)) ? 0 : f.scrollHeight; };   // v19.79：對話拉起來先看最下面（最新）   // v19.36：新的在上面，拉起來先看最上面
if ($('bVil')) $('bVil').onclick = e => { e.stopPropagation(); if (V.pan != null && V.panT > performance.now()) { V.pan = null; V.drag = null; } else { const b = VSLOTS.find(x => x.k === 'office'); V.pan = b ? b.x : 300; V.panT = performance.now() + 1e9; } renderCaps(); };
if ($('bMini')) $('bMini').onclick = e => { e.stopPropagation(); cellCard('view'); };   // v19.4：小地圖＝換地方小卡同一套
function renderCaps(){ if (!$('bVil')) return; const away = V.pan != null && V.panT > performance.now(), o = S && S.agOut, left = !away && o && typeof bzNow === 'function' ? dayTxt(Math.max(0, o.back - bzNow())) : '';
  const full = away ? `去找${H().name}` : left ? `回村子（還要 ${left}）` : '回村子', b = $('bVil'), t = $('bVilT');
  if (b.title !== full) { b.title = full; b.setAttribute('aria-label', full); }
  const tag = away ? '找勇者' : left; if (t.textContent !== tag) t.textContent = tag; t.hidden = !tag; }   // v20.22（開發者「回村子跟小地圖改到右上角，變成小圖示」）：完整文字放在提示，圖示下只留小標（還要幾天／找勇者）   // v19.36（定案草圖 02-08 二）：你出門時寫還要幾天
function renderAll(){ renderTop(); renderReplies(); if (sheetT) renderSheet(); }
// 待辦太多時不超出畫面：高度只到下面的訊息列上緣，裡面可以上下滑（第三階段清單第 7 條）
function alFit(){ const a = $('alerts'), c = $('chat'); if (!a.classList.contains('open')) return; const r = a.getBoundingClientRect(), k = a.offsetHeight ? r.height / a.offsetHeight : 1, tb = $('tutB'), top = e => { const y = e && e.offsetHeight ? e.getBoundingClientRect() : null; return y && y.top > r.top + 200 ? y.top : innerHeight; }, ct = Math.min(top(c), top(tb));   // 教學的對話框開著也讓開
 
  a.style.maxHeight = Math.max(160, Math.floor((ct - r.top) / (k || 1)) - 8) + 'px'; }
$('bell').onclick = e => { e.stopPropagation(); const on = $('alerts').classList.toggle('open'); $('bell').classList.toggle('open', on); alFit(); };
$('chH').onclick = () => $('chX').onclick(); if (typeof S !== 'undefined' && S) S.clineSeen = S.clineSeen || 0;
$('chX').onclick = () => { const on = $('app').classList.toggle('chatx'); $('chX').textContent = '✕'; if (on) S.clineSeen = S.msgs.length; $('chT').textContent = on ? H().name : '最新動態'; if (!on) { S.feedF = 'all'; const l = $('ltrov'); if (l) l.remove();   /* 信攤開時收紀錄，信一起收 */ } renderFeed(); $('feed').scrollTop = $('feed').scrollHeight; };
// v17.62 響應式：介面照螢幕寬度等比例縮放（以 390 寬為 1 倍，0.8～1.25）；地圖畫布本來就會自己撐滿，不縮放
let UIZ = 1, UIK = 1;   // v19.35：照 K3 螢幕大小定案，寬 393 就是草圖原尺寸（原本整體再縮成 0.82）
// §K總-5
function fitZoom(){ const ah = $('app').clientHeight || innerHeight; UIZ = clamp(Math.min(($('app').clientWidth || 393) / 393, ah / 852), .6, 2.2) * UIK; document.documentElement.style.setProperty('--z', UIZ); document.documentElement.style.setProperty('--zb', UIZ); }   // v19.80（開發者 12/6「記得我說的，當畫面變矮的時候，依比例進行調整」）：整個介面照寬（393＝1 倍）和高（852＝1 倍）比較小的那個縮放，畫面變矮就跟著縮小（最小 0.6）   // v19.78（開發者 12/6「將功能列跟對話框依比例縮小」）：功能列、對話框、回村子／小地圖、他在做什麼那條照螢幕「高度」放大（手機 852 高＝1 倍），電腦視窗寬但不高時不會大到蓋住勇者
// v17.71 iPhone 主畫面 App：畫面高度有時少了狀態列那一截（底下露出深色條），改用螢幕高度撐滿
function fitH(){ try { if (!navigator.standalone) return; const port = innerHeight >= innerWidth, full = port ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const h = Math.max(innerHeight, full) + 'px', a = $('app'); a.style.bottom = 'auto'; a.style.height = h; document.documentElement.style.height = h; document.body.style.height = h; } catch (e) {} }
fitH();
function setNavH(){ fitZoom(); document.documentElement.style.setProperty('--navh', '0px'); dockVars(); }
// v19.35（定案草圖 01-01）：地圖鋪滿整個畫面，最近一句、書籤浮在地圖上；記下它們佔了下面多高（畫面點）
function dockVars(){ try { const A = $('app').getBoundingClientRect(), n = $('nav').getBoundingClientRect(), R = document.documentElement.style, ap = $('app'), ch = $('chat');
  R.setProperty('--navb', '0px');   // v20.27（開發者「選單移到右上角，對話框置底」）：底下不再有功能列
  // v19.78（開發者 12/6「對話框直接卡在中間，但在手機上不會有這個問題，應該連在最底端的功能列上面，但不超過勇者的位置」）：
  //   原本用「功能列高度 ÷ 放大倍數」算，手機剛好 1 倍沒事，電腦視窗放大 1.4 倍就算錯、浮到中間 → 改成直接量畫面上的位置來貼（幾倍都對）
  const stick = (el, want) => { if (!el || !el.getClientRects().length) return; el.style.bottom = '0px'; const d0 = A.bottom - el.getBoundingClientRect().bottom; el.style.bottom = '100px'; const k = (A.bottom - el.getBoundingClientRect().bottom - d0) / 100 || 1; el.style.bottom = Math.max(0, (want - d0) / k) + 'px'; return k; };
  if (ap.classList.contains('chatx')) { ch.style.bottom = ''; ch.style.maxHeight = ''; ['caps', 'hcard'].forEach(id => { const e = $(id) || document.querySelector('#app .' + id); if (e) e.style.bottom = ''; }); return; }
  const k = stick(ch, 0) || 1; ch.style.bottom = '0px'; dockCap(k);   // v20.28：對話框直接貼底（0 不受放大倍數影響），不靠量的結果
  const c = ch.getBoundingClientRect(); if (c.height) { R.setProperty('--chb', Math.max(0, A.bottom - c.top) + 'px'); DOCKPX = Math.max(0, A.bottom - c.top);
    stick($('caps'), A.bottom - c.top + 6); stick(document.querySelector('#app .hcard'), A.bottom - c.top + 8); } } catch (e) {} }
// 對話框最高到勇者腳下：量勇者現在畫在畫面哪裡，對話框太高就從上面裁掉（舊的話往上捲走），不蓋住勇者
function dockCap(k){ const ch = $('chat'); if (!ch || $('app').classList.contains('chatx')) return; const n = $('nav').getBoundingClientRect(); let lim = '';
  if (!V.look && typeof HERO_SCR !== 'undefined' && HERO_SCR && performance.now() - HERO_SCR.at < 2000 && cv.width) { const r = cv.getBoundingClientRect(), f = r.height / cv.height, y = r.top + (HERO_SCR.y + HERO_SCR.r * .9) * f, room = $('app').getBoundingClientRect().bottom - y - 6;
    if (room > 60) lim = room / (k || 1) + 'px'; }
  if (ch.style.maxHeight !== lim) { ch.style.maxHeight = lim; ch.style.overflow = lim ? 'hidden' : ''; const fd = $('feed'); if (fd && lim) fd.scrollTop = fd.scrollHeight; } }
setInterval(() => { try { if (typeof S !== 'undefined' && S && S.msgs) { const ok = m => m.k === 'hero' || m.k === 'me' || m.k === 'npc' || m.see || (m.k.startsWith('ev') && m.g !== '日記'); let lm = null; for (let i = S.msgs.length - 1; i >= 0; i--) if (ok(S.msgs[i]) && !gwHeld(S.msgs[i])) { lm = S.msgs[i]; break; } if (+clineOld(lm) !== CLO.k) renderFeed(); } } catch (e) {} try { const ch = $('chat'), A = $('app').getBoundingClientRect(), k = parseFloat(getComputedStyle(ch).zoom) || UIZ || 1; dockCap(k > 0 ? k : 1); } catch (e) {} }, 1000);   // 勇者走動、換場景時跟著調
var DOCKPX = 0;   // 下面浮著的最近一句＋書籤有多高（畫面點），地圖鏡頭用
try { const ro = new ResizeObserver(() => dockVars()); ro.observe($('nav')); ro.observe($('chat')); } catch (e) {}
// v21.36（第六輪試跑錯 K，只看到一次、還沒重現，先加保險）：整個畫面不該被捲動；被捲上去（下面露出空白、上面狀態框不見）就拉回來。正在打字時不動，免得鍵盤蓋住輸入框
function unscroll(){ try { if (/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return; [document.documentElement, document.body, $('app')].forEach(e => { if (e && e.scrollTop) e.scrollTop = 0; if (e && e.scrollLeft) e.scrollLeft = 0; }); if (window.scrollY || window.scrollX) window.scrollTo(0, 0); } catch (e) {} }
window.addEventListener('scroll', unscroll); $('app').addEventListener('scroll', unscroll);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('alerts').classList.contains('open')) { $('alerts').classList.remove('open'); $('bell').classList.remove('open'); } });   // 待辦面板按 Esc 也能關
fitZoom(); window.addEventListener('resize', () => { fitH(); setNavH(); if (sheetT) sheetMax(); unscroll(); }); setTimeout(setNavH, 50);
// ================= v12：分頁的小元件 =================
function drawPortrait(c){ drawFace(c); }
function heroCard(h){   // v17.69：勇者檔案上方共用（design/ui/草圖_勇者檔案.png）
  const showG = h.revealed ? h.goal : h.said, need = expNeed(h.lv);
  return `<div class="hcd"><canvas id="pcv" width="32" height="32" aria-label="${esc(h.name)}的模樣"></canvas><div class="hci">
    <div class="ofr">${h.title ? `<b class="f14 cp">「${esc(h.title)}」</b>` : ''}<b class="f22">${esc(h.name)}</b><span class="num s"${TIPA('名聲', '個人名聲', `${h.name}自己累積的名聲`)}>${IC('名聲', 1)}<b class="f14">${fmt(Math.round(h.pf || 0))}</b></span><span class="rsp"></span><span class="num s"${TIPA('金幣', '錢包', `${h.name}自己的錢`)}>${IC('金幣', 2)}<b>${fmt(h.wallet)}</b></span></div>
    <div class="ofr f14"><span class="num s">${IC('戰力', 1)}<b class="f14">${esc(jobName(h))}</b></span><b>Lv${h.lv}</b>${h.master ? `<span class="mu">${esc(h.master)}的徒弟</span>` : ''}</div>
    <div class="ofr"><span class="htg"${TIPA('個性', TRAITS[h.trait].n, TRAITS[h.trait].d)}>${TRAITS[h.trait].n}</span><span class="htg"${TIPA('個性', TRAITS[h.trait2].n, TRAITS[h.trait2].d)}>${TRAITS[h.trait2].n}</span><span class="htg g"${TIPA('心願', '人生目標', (h.revealed ? '' : `${pron(h)}自己說的：`) + famTxt(GOALS[showG].d, famOf(h)))}>${h.revealed ? '' : '自稱'}${GOALS[showG].n}</span></div>
    <div class="ofl"${TIPA('經驗')}>${IC('經驗', 1)}<span class="pbar"><i style="width:${clamp(h.exp / need * 100, 0, 100)}%;background:var(--ok)"></i></span><span class="f14">${fmt(Math.floor(h.exp))}/${fmt(need)}</span></div></div></div>
    <div class="h4n">${[['體力', Math.round(h.sta), '#2f7a3a'], ['心情', moodTxt(h), '#c8901a'], ['壓力', stressTxt(h), '#b03a30']].map(([n, v, c]) => `<span class="pb num"${TIPA(n)}>${IC(n, 2)}<b style="color:${c}">${v}</b></span>`).join('')}</div><div class="f14 mu" style="text-align:center">${IC('信任', 1)} ${esc(trustTxt(h))}</div>`;
}
function gearSlots(h){   // v17.69 寶物頁：身上（武器、防具、寶物三格）、戰力、各區危險
  const AIC = ['布衣', '皮甲'], wn = WPN.n[h.wpn] + WNAME[h.cls], an = ARM.n[h.arm];
  const slot = (img, nm, tip) => `<div class="cslot"${tip}><span class="pb ns cbx">${img}</span><small>${esc(nm)}</small></div>`;
  const ch = Array.from({ length:CHARM_MAX }, (_, i) => { const k = h.charms[i]; return k ? slot(treIc(k, 2), TREASURES[k].n, TIPA('寶物', TREASURES[k].n, TREASURES[k].d)) : `<div class="cslot"><span class="cbx em">${IC('寶物', 2, 1)}</span></div>`; }).join('');
  const zs = ZONES.slice(0, topZ() + 1).map((Z, i) => [Z.n, danger(ratio(h, zD(i))), i]);
  return `<div class="pb ofc"><b class="f16">身上</b><div class="cslots">${slot(eqImg((EQ_WP[h.cls] || 'sword') + h.wpn, 32), wn, TIPA('戰力', wn, '現在用的武器'))}${slot(AIC[h.arm] ? IC(AIC[h.arm], 2) : eqImg('armor' + h.arm, 32), an, TIPA('防具', an, '現在穿的防具'))}<span class="csep"></span>${ch}</div><div class="f14 mu" style="text-align:right">寶物 ${h.charms.length} / ${CHARM_MAX}</div></div>
    ${typeof horseLine === 'function' ? horseLine(h) : ''}
    <div class="pb ofc"><div class="ofr"${TIPA('戰力')}>${IC('戰力', 2)}<b class="f16">戰力</b><b class="f22">${pwN(power(h), 1)}</b></div></div>
    ${typeof statPanel === 'function' ? statPanel(h) : ''}
    <div class="pb ofc"><b class="f16">各區危險（照現在的戰力）</b>${zs.map(([n, d, i]) => { const on = [0, 2, 3][d.i];
      return `<div class="ofr zr">${IC(['草原', '森林', '荒地'][i] || '危險', 1)}<b class="f16">${n}</b><span class="sk3">${[0, 1, 2].map(j => IC('危險', 1, j >= on)).join('')}</span><b class="f16 dg ${d.k}">${d.n}</b></div>`; }).join('')}</div>
    <div class="f14 mu">越危險的地方，越容易撿到寶物</div>`;
}
function hexRadar(h, ok, km){
  const ks = Object.keys(HEX), cx = 70, cy = 62, R0 = 46, pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI * 2 / ks.length; return [cx + Math.cos(a) * R0 * v, cy + Math.sin(a) * R0 * v]; };
  const poly = v => ks.map((k, i) => pt(i, v(k)).map(n => n.toFixed(1)).join(',')).join(' ');
  const lab = ks.map((k, i) => { const [x, y] = pt(i, 1.24); return `<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}" text-anchor="middle" font-size="11" font-weight="700" fill="${ok(k) ? '#3b2616' : '#9a8a72'}">${ok(k) ? HEX_TXT[k].hi.slice(0, 2) : '？'}</text>`; }).join('');
  return `<div class="pb ofc hxw"><svg width="150" height="128" viewBox="0 0 140 124" role="img" aria-label="${esc(h.name)}的個性圖"><polygon points="${poly(() => 1)}" fill="#fffaf0" stroke="#3f2631" stroke-width="2"/><polygon points="${poly(() => .5)}" fill="none" stroke="#c9b28a"/><polygon points="${poly(k => ok(k) ? Math.max(.08, h.hex[k] / 100) : .5)}" fill="rgba(247,201,74,.75)" stroke="#d6962a" stroke-width="2"/>${lab}</svg>
    <div class="hxi"><span class="num s">${IC('時間', 2)}<b class="f16">相處 ${km} 月</b></span><span class="f14 mu">越相處，看得越清楚</span></div></div>`;
}
function qCard(h, o, ag){
  const Z = o.z >= 0 ? ZONES[o.z] : null, d = o.D ? danger(ratio(h, misShow(o))) : null;   // v18.11：不再顯示成功率
  return `<div class="qcard" role="button" tabindex="0" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`} style="${o.ug ? 'border:2px solid #9a3a3a;background:#26181c' : o.boss || o.boss2 ? 'border:2px solid #7a5ac8' : ag ? 'border-color:#6b5aa8' : ''}"><div class="qa" style="background:${o.ug ? '#3a2228' : Z ? Z.c : '#8a6a46'}"><span>${o.ug ? '地下 · ' : ''}${typeTag(o)}${Z ? Z.n : '村子'} · ${durTxt(H(), o)}</span></div>
    <div class="qb"><div class="qn px">${o.n}</div><div style="font-size:12px;color:#6b4e33">${o.ug ? `${fmt(o.gold)} 金 · 惡名 +${o.inf}${o.violent ? ' · 要動手' : ''}` : ag ? `名聲 +${o.fame} · ${fmt(o.gold)} 金` : `報酬 <b style="color:var(--gold)">${fmt(o.reward)}</b> 金`}</div>
    ${d ? `<div class="seg"><i class="${d.i === 0 ? 'on' : ''}" style="background:#6fcf97"></i><i class="${d.i === 1 ? 'on' : ''}" style="background:#ffb347"></i><i class="${d.i === 2 ? 'on' : ''}" style="background:#ff7b7b"></i></div><div class="dg ${d.k}" style="font-size:12px">${d.n} · 建議戰力 ${pwN(misShow(o))}</div>` : '<div class="dg g" style="font-size:12px">不用打</div>'}
    ${o.until ? `<div style="font-size:12px" class="${o.until - S.day <= 1 ? 'dg r' : 'k'}">${dueTxt(o.until)}</div>` : ''}</div></div>`;
}
// v17.68 事務所：升格條件（圖示、達到沒、進度、名稱）、預設 100 家事務所（線上排名開放前的暫時名單）
function rankReqL(i){
  const it = [['名聲', S.fame >= RANKS[i][0], `${fmt(Math.round(S.fame))}/${fmt(RANKS[i][0])}`, '名聲'], ['代表作', (S.agDone || 0) >= AG_GATE[i], `${S.agDone || 0}/${AG_GATE[i]}`, '代表作（完成的事務所任務）']];
  if (i >= 6) it.push(['危險', !!S.bossDone, '魔王', '打倒骸骨魔王']);
  if (examLv(i)) it.push(['任務', (S.exam || 0) >= i, (S.exam || 0) >= i ? '通過' : rankOk(i) ? '等開路' : '未考', '升格考核']);
  return it;
}
let AGF = null;
function agencyField(){   // 97 家，名聲照名次遞減（固定種子，每次一樣）
  if (AGF) return AGF; const A = ['金', '銀', '北', '南', '東', '西', '鐵', '星', '風', '火', '雪', '藍', '紅', '白', '黑', '翠', '月', '日', '雷', '霜', '青', '紫', '橡', '鷹', '狼', '獅', '龍', '鹿', '熊', '燕'];
  const B = ['旗', '盾', '劍', '冠', '峰', '谷', '港', '橋', '塔', '城', '泉', '林', '火', '羽', '角', '牙', '光', '影', '石', '葉'], C = ['事務所', '經紀社', '傭兵團', '工作室', '公會', '商會', '經紀', '冒險社'];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, used = new Set();
  AGF = []; for (let i = 0; i < 97; i++) { let n; do n = A[Math.floor(rnd() * A.length)] + B[Math.floor(rnd() * B.length)] + C[Math.floor(rnd() * C.length)]; while (used.has(n)); used.add(n); AGF.push({ n, fame:Math.round(900 * Math.exp(-i / 18) + 4 * (97 - i) / 97) }); }
  return AGF;
}
// v17.67 人際：關係種類、愛心圖示、頭像底色、點頭像的小框
const relKind = n => { const h = H(); return n.dark ? 'dark' : n.role === 'rival' ? 'rival' : n.id === h.partner ? 'love' : n.aff >= 80 ? 'f3' : n.aff >= 50 ? 'f2' : n.aff >= 25 ? 'f1' : 'f0'; };
function relIcons(n){ const k = relKind(n);
  if (k === 'love') return IC('戀人', 2); if (k === 'rival') return IC('對手', 2); if (k === 'dark') return IC('空心', 2);
  const f = +k[1]; return [0, 1, 2].map(i => IC(i < f ? '心情' : '空心', 1)).join(''); }
const roleBg = n => ({ pupil:'#8fae6a', tavern:'#d0607a', smith:'#5a5a5a', guild:'#3f6ea0', priest:'#8a8a8a', mayor:'#7a4a2a', reporter:'#4a8a8a', fan:'#c08a30', merc:'#6a3a3a', elder:'#6a5ab0', rival:'#8a3a3a', rival2:'#5a5aa0', merchant:'#4a4a3a' }[n.role] || (n.sex === 'f' ? '#9a5a80' : '#4a7a5a'));
function npcBody(n){   // 點頭像的小框、村子裡點村民（v17.92）共用
  const h = H(), tr = (n.treat ?? -9) + 3 <= S.day, can = !n.dark && n.role !== 'rival', tags = [];
  const m = n.mate && npc(n.mate); if (m && m.alive) tags.push(n.wed ? `和${m.name}結婚了` : `和${m.name}交往中`);
  if (n.kids) tags.push('有小孩'); if (n.owe) tags.push(`欠${h.name} ${n.owe.g} 金`); if ((n.sick || 0) > dk()) tags.push('生病中');
  return `<div class="npw"><span class="pa2 big" style="background:${roleBg(n)}">${pimg(n)}</span><div class="npm"><div class="npn"><b class="f22">${esc(n.name)}</b>${relIcons(n)}</div><div class="f14 mu">${esc(n.title || '')}</div></div></div>
    ${can ? `<div class="npb"><button class="pb npa" data-treat="${n.id}" ${tr && S.gold >= 30 ? '' : 'disabled'}>${IC('金幣', 2, !(tr && S.gold >= 30))}<span>${tr ? '請客 30' : '剛請過'}</span></button><button class="pb npa" data-nhi="${n.id}" ${n.hiD === dk() ? 'disabled' : ''}>${IC('說話', 2, n.hiD === dk())}<span>${n.hiD === dk() ? '打過招呼' : '打招呼'}</span></button><button class="pb npa" data-ngift="${n.id}" ${S.gold >= 150 && (n.giftD ?? -9) + 6 <= S.day ? '' : 'disabled'}>${IC('寶物', 2, !(S.gold >= 150 && (n.giftD ?? -9) + 6 <= S.day))}<span>${(n.giftD ?? -9) + 6 <= S.day ? '送禮 150' : '剛送過'}</span></button>${canComp(n) ? `<span class="num s">${IC('一起出任務', 2)}<b class="cg">+${Math.round(n.pw * 100)}%</b></span>` : ''}</div>` : ''}
    <div class="f14 mu">${n.role === 'rival' ? '' : `交情 ${Math.round(n.aff)}・`}${relWord(n)}・${tags.join('・')}</div>${ROLE_FX[n.role] ? `<div class="f14 mu">${esc(ROLE_FX[n.role])}</div>` : ''}`;
}
// v17.102：對村民打招呼（免費，一個月一次）、送禮（150，半年一次）
function npcActBind(root, n, close){
  root.querySelectorAll('[data-nhi]').forEach(b => b.onclick = e => { e.stopPropagation(); if (n.hiD === dk()) return; n.hiD = dk(); affAdd(n.id, 2); toast(`你跟${n.name}打了招呼`); close(); renderAll(); });
  root.querySelectorAll('[data-ngift]').forEach(b => b.onclick = e => { e.stopPropagation(); if (S.gold < 150 || (n.giftD ?? -9) + 6 > S.day) return; S.gold -= 150; finAdd('other', -150); n.giftD = S.day; affAdd(n.id, 8); toast(`你送了${n.name}一份禮物`); close(); renderAll(); });
}
function npcPop(el, id){
  const n = npc(id); if (!n || !n.alive) return; const h = H();
  popAt(el, npcBody(n));
  $('popbox').querySelectorAll('[data-treat]').forEach(b => b.onclick = e => { e.stopPropagation(); if (S.gold < 30) return; S.gold -= 30; finAdd('treat', -30); n.treat = S.day; affAdd(n.id, 4); toast(`${h.name}和${n.name}吃了頓飯`); $('popbox').classList.remove('on'); renderAll(); });
  npcActBind($('popbox'), n, () => $('popbox').classList.remove('on'));
}
// v17.66 任務卡（新版）：標頭（事務所紫、委託棕）＋名稱＋名聲／報酬＋危險＋期限；右下加號＝排進去，排了變打勾
let qSel = null;
function qCard2(h, o, ag, inQ){
  const Z = o.z >= 0 ? ZONES[o.z] : null, d = o.D ? danger(ratio(h, misShow(o)) * compMul(o.comp)) : null;   // v18.11：不再顯示成功率
  const left = o.until ? o.until - S.day : null, dur = durTxt(h, o).replace(/ ?週/, '週').replace('約 ', '約');
  const tk = typeof tmKind === 'function' ? tmKind(o) : null, tmN = Math.max(1, o.days || 1), wp = typeof withPerson === 'function' && withPerson(o);   // v22.05：有人跟著的任務寫「做到完」   // v18.52：限時／不限時（草圖 design-wip design/ui/timed/草圖_限時任務卡.png）
  const tip = `${typeTag(o)}${Z ? Z.n : '村子'}${o.comp && npc(o.comp) ? ` · 和${npc(o.comp).name}同行` : ''}${o.ug ? ` · 惡名 +${o.inf}` : ''}`;
  return `<div class="pb qc2${o.ug ? ' ug' : ag && !o.req ? ' ag' : ''}${o.boss || o.boss2 ? ' boss' : ''}"${inQ ? '' : ` role="button" tabindex="0" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`}`}>
    <div class="qch">${IC(ag && !o.req ? '事務所' : '任務', 2)}<b>${Z ? (o.cell != null && CELL_N[o.z] ? CELL_N[o.z][o.cell] : Z.n) : '村子'}</b><span class="rsp"></span>${IC('時間', 1)}${wp ? '<b class="cr">做到完</b>' : tk === 'timed' ? `<b class="cr">限時 ${tmN} 週</b>` : tk === 'open' ? '<b class="cg">不限時</b>' : `<b>${dur}</b>`}</div>
    <div class="qcb"><div class="qcn">${esc(o.n)}</div>
    <div class="qcr">${ag ? `<span class="num s">${IC('名聲', 2)}<b>+${o.fame}</b></span>` : ''}<span class="num s">${IC('金幣', 2)}<b>${fmt(ag ? o.gold : o.ug ? o.gold : o.reward)}${tk === 'timed' ? ' <small class="cr">×1.3</small>' : ''}</b></span></div>
    <div class="qcr f14">${d ? `${Array.from({ length:d.i + 1 }, () => IC('危險', 2)).join('')}<b class="dg ${d.k}">建議戰力 ${pwN(misShow(o))}</b>` : `${IC('心情', 1)}<b class="cg">不用打</b>`}</div>
    <div class="qcr f14${tk === 'timed' || (left != null && left <= 1) ? ' cr' : ' mu'}">${tk ? `${left != null ? `剩 ${Math.max(0, left)} 月接・` : ''}${wp ? '有人等他，做完才回家，報酬多三成' : tk === 'timed' ? `${tmN} 週內做完，報酬多三成` : `預計 ${tmN} 週・做到完為止`}` : left != null ? `${IC('時間', 1)}剩 ${Math.max(0, left)} 月` : `<span class="mu" data-tip="任務|${esc(o.n)}|${esc(tip)}">${esc(tip)}</span>`}</div>
    <span class="qadd2 pb${inQ ? ' g' : ''}" aria-hidden="true">${IC(inQ ? '打勾' : '加號', 2)}</span></div></div>`;
}
// v17.59 花錢頁新版（design/ui/草圖_花錢.png）：一列一張粗框卡，圖示＋數字，說明收進說明框
const gIC = (p, sc = 1) => `<span class="gic">${IC('金幣', sc)}${typeof p === 'number' ? fmt(p) : p}</span>`;   // v21.18（開發者 12/9「金額不用寫『金』，用圖示代替」）
const priceBtn = (attr, p, dis, note) => `<span class="pbw"><button class="pb pbtn" ${attr} ${dis ? 'disabled' : ''}>${IC('金幣', 2, dis)}<b>${fmt(p)}</b></button>${note ? `<small>${esc(note)}</small>` : ''}</span>`;
const lvSq = (n, cur) => `<span class="lvsq">${Array.from({ length:n }, (_, i) => `<i class="${i <= cur ? 'on' : ''}"></i>`).join('')}</span>`;
// §K4-4 §E2
function shopView(h){
  const sm = npc('chen'), smOk = sm && sm.alive, nw = h.wpn + 1, na = h.arm + 1, qw = nw < 4 ? quote(WPN.price[nw], 'agent') : null, qa = na < 4 ? quote(ARM.price[na], 'agent') : null;
  const q0 = qw || qa, base = qw ? WPN.price[nw] : qa ? ARM.price[na] : 0;
  const line = smOk ? '強化照定價，素材記得帶來。' : byeNm('老葛不在了……'), why = '強化照定價（要素材），沒有折扣';   // v18.56（12/2 開發者「不折扣了」）：原本照舊武器價錢算交情折扣，已經沒用
  let out = `<div class="pb smith"${TIPA('鐵匠', smOk ? '鐵匠' + sm.name : '鐵匠鋪', why || '沒有東西可以升級了')}>${smOk ? `<span class="sav">${pimg(sm)}</span>` : ''}${IC('鐵匠', 2)}<span>「${esc(line)}」</span></div>`;
  const AIC = ['布衣', '皮甲'];
  const up = (kind, cur) => { const T0 = kind === 'w' ? WPN : ARM, nm = i => T0.n[i] + (kind === 'w' ? WNAME[h.cls] : '');
    const ef = i => (kind === 'w' ? (EQ_WP[h.cls] || 'sword') : 'armor') + i;
    const img = i => kind === 'a' && AIC[i] ? IC(AIC[i], 3) : eqImg(ef(i), 48);
    const nx = cur + 1, q = nx < 4 ? (kind === 'w' ? qw : qa) : null, can = q && S.gold >= q.p, cat = kind === 'w' ? '戰力' : '防具';
    let eff = '', safe = '';
    if (q && kind === 'w') { const P0 = power(h), P1 = P0 / WPN.mul[cur] * WPN.mul[nx], z0 = bestSafeZone(); let z1 = z0; for (let i = 0; i <= topZ(); i++) if (P1 / zD(i) >= 1.3) z1 = i;
      eff = `${Math.round(P0)} → <b class="cg">${Math.round(P1)}</b>`; }
    if (q && kind === 'a') eff = `防禦 ${GEAR2.body.v[cur]}% → <b class="cg">${GEAR2.body.v[nx]}%</b>`;   // v18：衣服＝防禦
    return `<div class="pb eqc"><div class="eqh"><span${TIPA(cat, kind === 'w' ? '武器' : '防具', kind === 'w' ? '打怪的強度，越高打得越快、越不容易受傷' : '越好越不容易受傷')}>${IC(cat, 2)}</span>${lvSq(4, cur)}</div>
      <div class="eqr"><div class="eqi2">${img(cur)}<b class="f22">${esc(nm(cur))}${!q && fN(kind) ? ` +${fN(kind)}` : ''}</b></div>${q ? `<span class="eqar">→</span><div class="eqi2">${img(nx)}<b class="f22">${esc(nm(nx))}</b></div>` : fN(kind) >= FORGE_MAX ? `<div class="eqi2 mx cg f16">強化到頂了</div>` : `<span class="eqar">→</span><div class="eqi2"><b class="f22 cg">+${fN(kind) + 1}</b></div>`}</div>
      ${q ? `<div class="eqb"><span class="num">${IC(cat, 2)}<span class="f22">${eff}</span></span>${priceBtn(`data-b="${kind}"`, q.p, !can)}</div>${safe}` : fN(kind) < FORGE_MAX ? forgeRow(kind) : ''}</div>`; };
  // v17.97：最高級之後再鍛造強化 +1～+10（每級武器戰力、防具血量 +6%；+3 以後失敗會退一級）
  const fN = k => (k === 'w' ? h.wf : h.af) || 0;
  const forgeRow = k => { const n = fN(k), c = forgeCost(n), pr = Math.round(FORGE_P[n] * 100);
    return `<div class="eqb"><span class="num"${TIPA('上升', '鍛造強化', `每強化一級${k === 'w' ? '攻擊 +6%' : '防禦 +1.5%'}。成功率 ${pr}%${n >= 3 ? '，失敗會退一級' : '，失敗不會退'}`)}>${IC('上升', 2)}<span class="f22">成功 ${pr}%</span>${n >= 3 ? '<small class="dg">失敗退一級</small>' : ''}</span>${priceBtn(`data-b="f${k}"`, c, S.gold < c)}</div>`; };
  return out + lootView(h);   // v18.6：鐵匠不賣裝備，改成倉庫（開箱）＋強化
}
// v21.19（開發者 12/10「可以」）：商隊每次隨機帶貨，都是村裡買不到的：力量藥劑、遠方的材料、遠方強敵的素材（§E1-5c 12/25：原本是高階強化卷軸）、寶箱鑰匙（＋有的話寶物）；每樣每次限買 1 份
const CV_ALL = ['boost', 'mat', 'mat3', 'key'];
function cvStock(c){ if (!c.stock) { const L = CV_ALL.slice().sort(() => Math.random() - .5); c.stock = L.slice(0, ri(3, 4)); c.mz = Math.min(6, Math.max(0, topZ()) + 1); c.sold = {}; } return c.stock; }
function caravanItems(h){ const c = S.mt && S.mt.caravan; if (!c) return []; const it = [];
  cvStock(c).forEach(k => { if (k === 'boost') it.push(['boost', '力量藥劑', `戰力永久 +5%（一輩子最多 ${BOOST_MAX} 瓶，已喝 ${h.boostN || 0} 瓶）`, 900 + rkx() * 300, IC('上升', 2)]);
    if (k === 'mat') { const mk = matKey(c.mz, 1); it.push(['mat', `${matName(mk)} ×3`, `遠方${ZONES[c.mz].n}的材料，打造用`, Math.round(matPrice(mk) * 3 * 2.5), matImgTag(mk, 32)]); }
    if (k === 'mat3') { const mk = matKey(c.mz, 3); it.push(['mat3', `${matName(mk)} ×2`, `遠方${ZONES[c.mz].n}強敵的素材，跳階加星用`, cvP3(c.mz), matImgTag(mk, 32)]); }
    if (k === 'key') it.push(['key', '寶箱鑰匙 ×2', '開銀箱、金箱用。村裡買不到', 400, IC('鎖', 2)]); });
  if (c.t && TREASURES[c.t] && !h.charms.includes(c.t)) it.push(['charm', TREASURES[c.t].n, TREASURES[c.t].d, 2500 + rkx() * 600, IC('寶物', 2)]);
  return it; }
const BOOST_MAX = 5;
function cvNo(h, c, k){ if (k === 'charm') return h.charms.length >= CHARM_MAX ? '帶不下了' : ''; if (k === 'boost' && (h.boostN || 0) >= BOOST_MAX) return '不能再喝了'; return (c.sold || {})[k] || (k === 'boost' && c.boost) ? '賣完了' : ''; }
function cvGet(h, c, k){ c.sold = c.sold || {}; c.sold[k] = 1; S.mat = S.mat || {};
  if (k === 'boost') { h.boost = (h.boost || 0) + .05; h.boostN = (h.boostN || 0) + 1; c.boost = 1; }
  if (k === 'mat') { const mk = matKey(c.mz, 1); S.mat[mk] = (S.mat[mk] || 0) + 3; }
  if (k === 'mat3') { const mk = matKey(c.mz, 3); S.mat[mk] = (S.mat[mk] || 0) + 2; }
  if (k === 'key') gainKey(2); }
function cvBuy(k, p){ const h = H(), c = S.mt && S.mt.caravan; if (!c || S.gold < p || cvNo(h, c, k)) return; const e = caravanItems(h).find(x => x[0] === k); if (!e) return;
  S.gold -= p; if (typeof finAdd === 'function') finAdd('other', -p); cvGet(h, c, k);
  if (k === 'charm') { h.charms.push(c.t); c.t = null; }
  ev('good', '商隊', `你在商隊買了${e[1]}${k === 'boost' || k === 'charm' ? '給' + h.name : '，放進倉庫'}（${fmt(p)} 金）`); renderAll(); }
const cvRow = (h, c, [k, n, d, p, ic], at) => { const no = cvNo(h, c, k);
  return `<div class="pb pit cvr"><span class="cvi">${ic}</span><span class="cvm"><b class="f16">${esc(n)}</b><small>${esc(d)}</small></span>${priceBtn(`${at}="${k}" data-cp="${p}"`, p, S.gold < p || !!no, no)}</div>`; };
function caravanView(h){ const c = S.mt && S.mt.caravan;
  if (!c) return `<div class="pb care"><span class="cbi">${IC('商隊', 3, 1)}</span><div class="cbm"><b class="f16">商隊現在不在</b><div class="f14 mu">來的時候，鈴鐺會提醒你</div></div></div>`;
  c.seen = 1; const L = caravanItems(h);
  return `<div class="pst f16">${IC('時間', 2)}<b>${c.until > S.day ? `再 ${c.until - S.day} 個月就走` : '這個月就走'}</b><span class="f14 mu cvn">這次帶了 ${L.length} 樣（每次不一樣）</span></div>`
    + L.map(e => cvRow(h, c, e, 'data-cv')).join('') + `<div class="f14 mu">用事務所的錢買；藥劑、寶物直接給${esc(h.name)}，其他放進倉庫</div>`;
}
// ================= v13：事務所頁的元件 =================　§K4-3 §G1 §H6
const FINN = { pot:['藥水', '#e0503c'] /* §D3-3b v23.09 */, pay:['勇者薪酬', '#e07a5f'], biz:['跑業務', '#7fc8a9'], wage:['採集工薪水', '#d4a373'], cut:['委託報酬', '#6fcf97'], hunt:['打怪抽成', '#9bd88f'], treat:['請他吃喝、送禮', '#f2a65a'], merc:['同行傭金', '#c08457'], ag:['事務所任務', '#59a8ff'], upkeep:['每月開銷', '#ff7b7b'], cbrent:['王都分部房租', '#c96a5a'], cbopen:['王都分部開張費', '#c96a5a'], loan:['還高利貸', '#ff5a5a'], shop:['商店', '#ffb347'], svc:['工錢、跑腿', '#e0b48a'], care:['幫他付房租、零用錢', '#ff9ec4'], office:['蓋設施', '#c9b6ff'], other:['其他（賽事、商隊、人情…）', '#a3abbd'], trav:['交通（傳送陣）', '#9a7ac8'], smith:['鐵匠（強化、修鑰匙）', '#e0a050'], recycle:['回收裝備', '#8fd0a8'], mat:['素材（賣、交委託）', '#b8d870'] };   // v18.19：原本都算進「其他」
function finView(){
  const hs = (S.finH || []).slice(-12);
  if (hs.length < 2) return `<div class="sec">收支</div><div class="card k" style="font-size:12px">再過幾個月，這裡會畫出事務所的錢怎麼變和錢的去向</div>`;
  const W = 300, Hh = 90, gs = hs.map(x => x.g), lo = Math.min(0, ...gs), hi = Math.max(...gs, 1), xs = i => 10 + i * (W - 20) / (hs.length - 1), ys = v => Hh - 10 - (v - lo) / (hi - lo || 1) * (Hh - 24);
  const pts = gs.map((v, i) => `${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');
  const sum = {}; hs.forEach(x => Object.keys(x.c).forEach(k => sum[k] = (sum[k] || 0) + x.c[k]));
  const ins = Object.keys(sum).filter(k => sum[k] > 0).sort((a, b) => sum[b] - sum[a]), outs = Object.keys(sum).filter(k => sum[k] < 0).sort((a, b) => sum[a] - sum[b]);
  const tin = ins.reduce((a, k) => a + sum[k], 0), tout = -outs.reduce((a, k) => a + sum[k], 0), mx = Math.max(tin, tout, 1);
  const bar = k => `<div class="fr"><span class="fl">${FINN[k] ? FINN[k][0] : k}</span><span class="fb"><i style="width:${Math.abs(sum[k]) / mx * 100}%;background:${FINN[k] ? FINN[k][1] : '#7a5a3a'}"></i></span><span class="fv ${sum[k] < 0 ? 'dg r' : 'dg g'}">${sum[k] > 0 ? '+' : ''}${fmt(Math.round(sum[k]))}</span></div>`;
  const net = tin - tout;
  return `<div class="sec">收支（最近 ${hs.length} 個月）</div><div class="card">${trLine()}
    <div class="row" style="font-size:12px"><span>收入 <b class="dg g">+${fmt(Math.round(tin))}</b></span><span>支出 <b class="dg r">-${fmt(Math.round(tout))}</b></span><span>淨賺 <b style="color:${net >= 0 ? '#2f7a3a' : '#b03a30'}">${net >= 0 ? '+' : ''}${fmt(Math.round(net))}</b></span></div>
    <svg width="100%" viewBox="0 0 ${W} ${Hh}" style="display:block;margin:6px 0" role="img" aria-label="最近 ${hs.length} 個月事務所的錢的變化，從 ${fmt(gs[0])} 到 ${fmt(gs[gs.length - 1])}">${lo < 0 ? `<line x1="0" x2="${W}" y1="${ys(0)}" y2="${ys(0)}" stroke="#ff7b7b" stroke-dasharray="3 3" stroke-width="1"/>` : ''}<polyline points="${pts}" fill="none" stroke="#f2c14e" stroke-width="2.5" stroke-linejoin="round"/>${gs.map((v, i) => i === gs.length - 1 ? `<circle cx="${xs(i)}" cy="${ys(v)}" r="3.5" fill="#f2c14e"/>` : '').join('')}<text x="${W - 4}" y="12" text-anchor="end" font-size="10" fill="#a3abbd">${fmt(hi)}</text><text x="${W - 4}" y="${Hh - 2}" text-anchor="end" font-size="10" fill="#a3abbd">${fmt(lo)}</text></svg>
    ${ins.map(bar).join('')}${outs.map(bar).join('')}</div>`;
}
function repView(){
  const rp = S.rep, L = [[0, '惡名昭彰', '#ff5a5a'], [15, '血汗事務所', '#ff7b7b'], [35, '有些負評', '#ffb347'], [55, '風評還不錯', '#8fe0b0'], [75, '良心事務所', '#6fcf97']], cur = [...L].reverse().find(x => rp >= x[0]);
  const log = (S.repLog || []).slice(-6).reverse();
  return `<div class="sec">口碑（你怎麼對待勇者）</div><div class="card"><div class="row"><b style="color:${cur[2]}">${cur[1]}</b><span>${Math.round(rp)} / 100</span></div>
    <div class="repg">${L.map(([v, n, c], i) => `<i style="flex:${(L[i + 1] ? L[i + 1][0] : 100) - v};background:${c}"></i>`).join('')}<b style="left:${clamp(rp, 1, 99)}%"></b></div>
    <div class="row k" style="font-size:12px;margin-top:2px"><span>惡名昭彰</span><span>良心事務所</span></div>
    ${log.length ? `<div style="margin-top:8px">${log.map(x => `<div class="kv"><span>${esc(x.why)}</span><span class="${x.v > 0 ? 'dg g' : 'dg r'}" style="flex:none;margin-left:8px">${x.v > 0 ? '+' : ''}${x.v}</span></div>`).join('')}</div>` : '<div class="k" style="font-size:12px;margin-top:6px">最近沒有大事影響口碑</div>'}
    <div class="k" style="font-size:12px;margin-top:6px">口碑越低，下一代願意簽約的人越少，一開始也越不信任你。</div></div>`;
}
function eventView(h){
  const mo = S.day % 12, until = m => (m - mo + 12) % 12, reg = S.tour && S.tour.y === curY();
  const ev3 = [['武鬥大會報名', 7, reg ? '<span class="dg g">已報名</span>' : h.lv < 3 ? `四年一次・勇者 Lv3 才能報名` : '四年一次，會問你要不要報名', 1], ['武鬥大會', 9, reg ? `<span class="dg g">${esc(h.name)}會出賽</span>` : '四年一次・沒報名就不會出賽', 1], ['年度勇者大賞', 11, stageOf() >= 1 ? '五個獎項，也有「最操事務所」' : '事務所到「地方」階段才會入圍']];
  const th = (S.tHist || []).slice(-6).reverse(), ah = (S.awHist || []).slice(-6).reverse(), champs = (S.tHist || []).filter(t => t.me).length, wins = (S.awHist || []).reduce((a, t) => a + t.won, 0);
  const EIC = ['對手', '對手', '代表作'];   // v17.83 新版（design/ui/草圖_旗下與生平.png）
  return `<div class="sec2 f16 mu">接下來</div><div class="ev3">${ev3.map(([n, m, t, tour], i) => { const u = tour ? monthsToTour(m) : until(m); return `<div class="pb${u === 0 ? ' au' : ''}"${TIPA(EIC[i], n, t.replace(/<[^>]+>/g, ''))}>${IC(EIC[i], 3)}<b class="f14">${n}</b><span class="num">${IC('時間', 2)}<b>${u === 0 ? '本月' : u >= 12 ? Math.floor(u / 12) + ' 年' + (u % 12 ? ' ' + u % 12 + ' 月' : '') : u + ' 月'}</b></span><small class="mu">${t}</small></div>`; }).join('')}</div>
    <div class="g2n"><span class="pb num"${TIPA('對手', '武鬥大會冠軍', '')}>${IC('對手', 2)}<b>${champs}</b><small class="f14 mu">冠軍</small></span><span class="pb num"${TIPA('代表作', '大賞得獎數', '')}>${IC('代表作', 2)}<b>${wins}</b><small class="f14 mu">大賞得獎</small></span></div>
    <div class="sec2 f16 mu">比賽紀錄</div>${th.length || ah.length ? `<div class="pb nwl">${th.map(t => `<div>${IC('對手', 2)}<span class="f16">第 ${t.y} 年武鬥大會・${esc(t.hero)}</span><span class="pb ns etag ${t.me ? 'g' : 'p'}">${['首輪淘汰', '四強', '亞軍', '冠軍'][t.place]}</span></div>`).join('')}${ah.map(t => `<div>${IC('代表作', 2)}<span class="f16">第 ${t.y} 年勇者大賞・${esc(t.hero)}</span><span class="pb ns etag ${t.won ? 'g' : 'p'}">${t.won} 座${t.harsh ? '・最操' : ''}</span></div>`).join('')}</div>` : '<div class="pb ofc f14 mu">還沒有比賽紀錄</div>'}`;
}
function lifeColor(t){ return /冠軍|打倒|最佳|心願達成|傳說|守住|擊退/.test(t) ? '#f2c14e' : /重傷|倒下|跛|死|逃跑|醜聞|後遺症|分開|失戀/.test(t) ? '#ff7b7b' : /在一起|結婚|出生|求婚|戀/.test(t) ? '#e88aa8' : /找到|轉職|痊癒|朋友|買/.test(t) ? '#6fcf97' : '#59a8ff'; }
// v20.23：「選單」按鈕的紅數字＝四顆舊書籤的加起來；沒有數字但有「新」就掛「新」
const chestOpenN = () => (S.keys || 0) > 0 ? Math.min((S.ware || []).length, S.keys) : 0;   // §K4 v22.83（AI 試跑 v22.80 第 93～110 步）：選單紅點算的能開的寶箱，倉庫裡「寶箱」分頁也標同一個數字
// §K1 v23.30 之後（方絢 12/23「委託跟倉庫有顯示1但打開都沒新東西」）：選單格子上的數字，點進去第一眼一定要看得到它在講什麼；不用你處理的不掛
const cvNew = () => !!(S.mt && S.mt.caravan && !S.mt.caravan.seen);   // 商隊來了還沒看過貨：掛在「商店」，看過就消失
const sickFr = () => S.npcs.filter(n => n.alive && !n.gone && n.role !== 'fan2' && (n.sick || 0) > dk() && n.aff >= 50);   // 生病的好朋友：掛在「人際」，看過名單就消失（n.sickSee 記看過的是哪一次生病）
const facUp = () => { const fresh = S.gen === 1 && S.day < 2; return S.build || fresh ? [] : Object.keys(OFFICE).filter(k => { const l = S.office[k] || 0; return l < officeMax(k) && S.gold - officeCost(k, l) >= upkeep() * 3; }); };   // v17.23：「買得起」要扣掉 3 個月開銷的預備金才算；第一代頭兩個月先不提醒。設施那頁同一間標「錢夠了」
const dueQ = o => !!(o.until && o.until - S.day <= Q_URG);   // 排好的案子快到期（跟他自己提前去做同一個算法）
function menuBadge(){ const e = $('bd_menu'); if (!e) return; let n = 0, nw = false; Object.values(MB_BD).forEach(t => { const b = BDG[t]; if (!b || !b[0]) return; if (!Object.keys(MB_BD).some(k => MB_BD[k] === t && featOn(k))) return;   /* v21.46（錯 AH）：那一格還沒開（倉庫第 3 個月才開）就不算進紅數字 */ if (typeof b[0] === 'number') n += b[0]; else nw = true; });   { let t = $('bd_mnw'); const on = typeof fnwAny === 'function' && fnwAny(); if (on && !t) { t = document.createElement('i'); t.id = 'bd_mnw'; t.className = 'nwt'; t.textContent = '新'; e.parentElement.appendChild(t); } if (t) t.hidden = !on; }   /* §K0-1-3：有數字時也看得到「新」，放左上角 */
  const v = n || (nw ? '新' : ''), key = String(v); if (e._k === key) return; e._k = key; e.textContent = v; e.className = 'bdg' + (v ? ' on' : '') + (!n && nw ? ' y' : ''); if (sheetT === 'menu') renderSheet(); }
// v12.5：底部徽章與排程進度
function updBadges(h){ setTimeout(menuBadge, 0);
  const set = (t, v, c) => { if (t !== 'menu') BDG[t] = [v, c]; const e = $('bd_' + t); if (!e) return; const on = v != null && v !== 0 && v !== ''; const key = on ? v + c : ''; if (e._k === key) return; e._k = key; e.textContent = on ? v : ''; e.className = 'bdg' + (on ? ' on' : '') + (c ? ' ' + c : ''); };
  const due = S.agTasks.filter(o => o.until - S.day <= 2).length + (S.bizBack || []).length;   // v21.24：跑業務帶回來還沒決定的也算；已經排好、快到期的不算（他會自己提前去做，鈴鐺照樣提醒）
  set('quest', due || ($('dQuest').classList.contains('on') && S.offers.some(o => !o.post) ? '新' : 0), due ? '' : 'y');
  set('gear', chestOpenN(), 'g');   // v18.6：有鑰匙能開的寶箱
  set('shop', cvNew() ? '新' : 0, 'y');
  const up = facUp().length;
  set('office', up, 'g'); set('fame', $('dOffice').classList.contains('on') ? '新' : 0, 'y');   // 事務所升級：等級和好處寫在「名聲」那頁
  const cr = typeof cloud !== 'undefined' && cloud.remote, newer = cr && (cr.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cr.gen !== S.gen || cr.day !== S.day);
  set('set', newer ? '!' : 0, '');
  set('ppl', sickFr().filter(n => n.sickSee !== n.sick).length, 'y');   // 他在問你的事不掛在這裡：問題框本來就在畫面上
  const ring = $('qRing'); if (ring) { const n = S.queue.length; ring.setAttribute('stroke-dashoffset', 182.2 * (1 - n / Q_MAX)); ring.parentNode.parentNode.classList.toggle('empty', !n && !['dead', 'retired', 'left'].includes(h.act)); ring.parentNode.parentNode.dataset.q = Math.min(n, Q_MAX); }   // v17.29：任務方塊下方 4 格進度
}
// 大事件：整頁劇情
const BIG_Q = new Set(['hid', 'draft2', 'kidnap', 'love', 'propose', 'retire', 'scandal', 'family', 'draft', 'plague', 'crisis', 'reveal', 'raid', 'tStrat', 'tAdv', 'aLeave', 'aPoach', 'aScandal', 'aBreak', 'aBully', 'aReport']);
// ================= v15：惡劣系統（惡名、惡行階梯、入獄、地下委託、稽查、抽身、改過）＋名聲的好處 =================　§H5 §惡-1 §惡-3 §惡-4 §惡-5 §惡-7
// 口碑＝雇主風評（你怎麼對待勇者）；惡名＝地下風評（事務所對外做了多少壞事），20 以下不顯示
const VICE_N = ['', '小毛病', '惡行', '犯罪', '失控'];
const CAUSE_N = { debt:'背債缺錢', family:'家裡缺錢', addict:'魔藥成癮', betray:'覺得被背叛', burn:'長期過勞', astray:'被人帶壞' };
function infamyAdd(v, why, accomp){
  S.infamy = clamp((S.infamy || 0) + v, 0, 100);
  if (S.infamy >= 20) S.infamySeen = 1;
  if (accomp) { S.accomp = S.accomp || []; S.accomp.push({ d:S.day, t:why }); if (S.accomp.length > 40) S.accomp.shift(); }
  if (v >= 5 && !offline && S.infamySeen) ev('warn', '惡名', `${why}（惡名 +${Math.round(v)}）`);
}
// 墮落的原因：玩家回頭看要找得到線索
function viceCause(h){
  if (h.addict) return 'addict';
  if ((h.ledAstray || 0) >= 2) return 'astray';
  if (h.wallet < 40 && h.goal === 'filial') return 'family';
  if (h.wallet < 40) return 'debt';
  if (h.trust < 30) return 'betray';
  if ((h.burn || 0) > 75) return 'burn';
  return null;
}
// 每月：主力的惡行階梯、改過、出獄後、事務所的地下世界
function viceTick(){
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  h.vice = h.vice || 0;
  S.infamy = Math.max(0, (S.infamy || 0) - .3);   // 惡名只會隨時間慢慢下降
  if (h.jailed) return;
  const cause = viceCause(h);
  // 改過的三步
  if (h.reform) reformTick(h, cause);
  else if (cause && h.vice < 4) {
    const p = .015 * (1.4 - hx(h, 'H')) * (1 + (h.stress > 70 ? .5 : 0)) * (S.underworld ? 1.4 : 1) * (hx(h, 'H') < .3 ? 1.3 : 1);
    if (chance(p)) viceUp(h, cause);
  }
  // 通緝中被包庇：每月可能被抓
  if (h.wanted && chance(.08)) { h.wanted = 0; jailHero(h, ri(18, 36), '公會的人還是找上門，把他帶走了'); infamyAdd(10, '包庇的通緝犯被抓到', true); }
  // 低誠實又缺錢的勇者：主動提議走門路
  if (!S.underworld && !offline && !S.q && hx(h, 'H') < .35 && h.wallet < 60 && h.trust >= 30 && chance(.04)) ask('vPropose', '老闆……我認識一些人，有門路賺快錢。要不要做？', ['好，介紹給我', '不要碰那些'], {}, 2);
  if (S.loan > 0 && S.gold < 0 && !S.underworld && !S.q && !offline && chance(.15)) ask('uwDebt', '（討債的人一腳踹開門：「還不出來？！——那就用你家勇者的身手來抵！」）', ['答應', '想辦法還錢'], {}, 2);
  // 地下世界：有把柄在別人手上之後，地下委託會一直來
  if (S.underworld) {
    const ug = S.agTasks.filter(t => t.ug);
    if (ug.length < 1 && chance(.15)) pushUg();   // v17.95：原本少於 2 件、每天 35%
  }
  // 王國稽查
  if ((S.infamy || 0) >= 70 && !S.q && !offline && S.day >= (S.auditCd || 0) && chance(.05)) { S.auditCd = S.day + 24; ask('vAudit', '（王國的稽查官來到事務所：「依法調閱貴事務所近年帳本。請配合。」）', ['配合調查', '銷毀帳本', '讓勇者頂罪'], {}, 2); }
  // 和事務所合不合：誠實的人待在黑心事務所會痛苦；不老實的人在乾淨事務所覺得被管
  if ((S.infamy || 0) > 30) { adj('trust', -hx(h, 'H') * S.infamy / 100 * 1.5); adj('stress', hx(h, 'H') * S.infamy / 100 * 2); }
  else if ((S.infamy || 0) < 10 && hx(h, 'H') < .3) adj('mood', -.5);
  // 名聲的感受：重視地位、外向的人越紅越開心；內向、想安穩的人越紅壓力越大
  const st = stageOf();
  if (st >= 1) {
    if (dw(h, 'status') || hx(h, 'X') > .65) adj('mood', .6 * st);
    if (hx(h, 'X') < .35 || dw(h, 'tranquility')) adj('stress', .7 * st);
  }
}
function viceUp(h, cause){
  h.vice++; h.cause = cause; h.viceLog = h.viceLog || [];
  const lv = h.vice;
  if (!offline) sys(`（線索：${h.name}最近好像${{ debt:'很缺錢', family:'常常寄錢回家，自己卻吃不飽', addict:'常常往神殿後面的小巷子跑', betray:'對你很冷淡', burn:'整個人很空洞', astray:'常常跟一些奇怪的人混在一起' }[cause]}）`);
  if (lv === 1) { ev('warn', '小毛病', pick([`${h.name}放了商會的鴿子`, youth(h) ? `${h.name}在廣場玩鬧，吵到大家睡覺` : `${h.name}喝醉在酒館鬧事`, `${h.name}跟人吵架摔東西`])); logLife('開始出現一些小毛病'); }
  if (lv === 2) {
    const k = pick(['bully', 'steal', 'claim']);
    if (k === 'bully') { const n = pick(S.npcs.filter(x => x.alive && x.role !== 'rival')); if (n) { n.aff = Math.max(0, n.aff - 15); ev('bad', '惡行', `${h.name}欺負了${n.name}`); } }
    if (k === 'steal') { const g = Math.min(Math.max(0, S.gold), ri(80, 200) + h.lv * 10); S.gold -= g; finEv(-g, '帳目短少'); ev('bad', '帳目短少', `事務所的帳少了 ${fmt(g)} 金，${h.name}說不知道`); h.wallet += g; }
    if (k === 'claim') { ev('bad', '惡行', `${h.name}把同伴的功勞說成自己的`); S.npcs.forEach(n => { if (n.alive && n.aff >= 40) n.aff -= 5; }); }
    logLife('做了一些見不得人的事');
  }
  if (lv === 3) {
    const k = cause === 'addict' && !youth(h) /* 方絢 12/23：少年不碰到「在地下賭場用魔藥」 */ ? 'drug' : h.partner && hx(h, 'A') < .35 ? 'dv' : pick(['fraud', 'extort', 'guard']);
    const t = { fraud:'幫人詐騙商會', extort:'勒索小商家', guard:'替地方幫派圍事', drug:'在地下賭場用魔藥', dv:'對伴侶動手' }[k];
    h.crime = k; logLife(`犯下：${t}`);
    if (k === 'drug') h.addict = 1;
    if (k === 'dv') { const pa = npc(h.partner); if (pa) pa.aff = Math.max(0, pa.aff - 40); }
    if (!offline) ask('vCrime', `（記者阿柯衝進事務所：「你家${h.name}${t}——我手上有證據！你要怎麼處理？！」）`, ['包庇，把新聞壓下來', '交給公會處理', '勸他自首'], { k }, 2);
    else { addFame(-30); }
  }
  if (lv === 4) {
    const kill = hx(h, 'A') < .4 && chance(.4);
    h.wanted = 1; h.crime = kill ? 'kill' : h.crime;
    if (kill) { S.npcs.push(mkNpc({ id:'vf' + S.day, title:'被害者家屬', name:freeName(), sex:chance(.5) ? 'm' : 'f', role:'victim', age:ri(25, 70), pw:0, grudge:h.name }, 0)); logLife('在衝突中失手殺了人'); }
    if (!offline) ask('vWanted', `（公會發出通緝令：${h.name}${kill ? '在衝突中失手殺了人' : '犯下重罪'}，限期交人）`, ['交人', '包庇他'], { kill }, 2);
  }
}
function jailHero(h, m, why){
  h.jailed = 1; h.record = 1; h.wanted = 0; h.goneDays = m; setAct('gone'); h.alpha = 0; h.jailIn = S.day;
  ev('bad', '入獄', `${h.name}${why ? why + '，' : ''}被判服刑 ${m} 個月`); logLife(`入獄服刑 ${m} 個月`); remember('used', { n:'入獄' });
  S.queue = []; addFame(-Math.round(20 + m));
}
function jailRelease(){
  const h = H(); h.jailed = 0; h.alpha = 1; h.x = GX; h.y = GY; h.tx = GX; setAct('rest');
  S.npcs.forEach(n => { if (n.alive && n.role !== 'victim') n.aff = Math.round(n.aff * .3); });   // 很多人已經不認他了
  h.vice = Math.max(1, h.vice - 1); h.stress = 50; adj('mood', -10);
  ev('warn', '出獄', `${h.name}服刑期滿，回到村子。很多人已經不認他了`); logLife('出獄，回到村子');
  if (!offline) say(pickS(['……我回來了。你還願意帶我嗎？', '外面的空氣，好久沒聞到了']));
}
// 改過：承認 → 切斷原因 → 穩定期，可能復發
function startReform(h){ h.reform = { st:1, since:S.day }; adj('trust', 6); ev('good', '承認', `${h.name}終於說出了真話，想重新開始`); logLife('對經紀人說出真話，想改過'); }
function causeCleared(h, c){
  return { debt:h.wallet >= 150, family:h.wallet >= 150, addict:!h.addict, betray:h.trust >= 70, burn:(h.burn || 0) < 40, astray:(h.ledAstray || 0) === 0 }[c || h.cause] ?? true;
}
function reformTick(h, cause){
  const r = h.reform;
  if (r.st === 1 && causeCleared(h)) { r.st = 2; r.since = S.day; r.need = ri(12, 24); ev('good', '改過', `${h.name}斷掉了讓${pron(h)}墮落的原因（${CAUSE_N[h.cause] || '說不清楚的理由'}），進入穩定期`); }
  if (r.st >= 1 && h.stress > 75 && h.wallet < 40 && chance(.12)) { relapse(h, '壓力太大又缺錢'); return; }
  if (r.st === 2 && S.day - r.since >= r.need) {
    h.vice = Math.max(0, h.vice - 1); h.reform = null; h.ledAstray = 0;
    addFame(10); const fan = npc('fan'); if (fan && fan.alive) fan.aff = Math.min(100, fan.aff + 15);
    ev('good', '浪子回頭', `${h.name}撐過了穩定期，真的回到正軌了`); logLife('浪子回頭'); remember('reform');
  }
}
function relapse(h, why, byYou){
  h.reform = null; h.vice = Math.min(4, (h.vice || 0) + (byYou ? 1 : 0));
  if (byYou) { adj('trust', -20); if (!offline) say('……是你把我拉回去的。'); }
  ev('bad', '復發', `${h.name}又回到老路上了（${why}）`); logLife('改過失敗，又回到老路');
}
// 地下委託
const UG = [
  { k:'ugSmuggle', n:'地下委託：走私護送', gold:600, inf:6, fail:.32, d:'幫地下商會運一批不能見光的貨，被抓到就是醜聞' },
  { k:'ugDebt', n:'地下委託：替貴族討債', gold:450, inf:5, fail:.28, d:'去欠債的人家裡「好好談」，誠實、和善的人會很痛苦' },
  { k:'ugFix', n:'地下委託：打假賽', gold:700, inf:7, fail:.3, d:'在鬥技場故意輸，賭盤的人會付錢' },
  { k:'ugSabo', n:'地下委託：破壞對手的任務', gold:500, inf:6, fail:.3, d:'讓對手事務所的委託出包，對手名聲會跌' },
  { k:'ugGuard', n:'地下委託：替幫派圍事', gold:900, inf:9, d:'站在幫派那邊撐場面，可能要動手', violent:1, dk:[.8, 1.1], z:2 },
  { k:'ugHit', n:'地下委託：除掉某個人', gold:1800, inf:18, d:'沒有人會說出口的委託。要勇者本人同意', violent:1, dk:[1, 1.4], z:3, minInf:50 },
];
UG.forEach(u => { AGT[u.k] = { n:u.n, days:1, fame:0, gold:u.gold, z:u.z ?? -1, d:u.d }; });
function pushUg(){
  if (youth(H())) return;   // v21.50 少年：地下勢力不跟小孩談，不送地下委託
  const h = H(), pool = UG.filter(u => (S.infamy || 0) >= (u.minInf || 0)), u = pick(pool); if (!u) return;
  S.agTasks.push({ id:S.day * 100 + ri(80, 99), ag:u.k, ug:1, inf:u.inf, fail:u.fail || 0, violent:u.violent || 0, n:u.n, days:1, D:u.dk ? Math.round(powerS(h) * rand(u.dk[0], u.dk[1])) : 0, z:u.z ?? -1, fame:0, gold:Math.round(u.gold * (1 + rkx() * .3)), share:.2, until:S.day + ri(3, 6) });
  if (!offline) ev('warn', '地下', `有人悄悄塞了一張紙條：「${u.n.replace('地下委託：', '')}」`);
}
function resolveUg(h, o){
  S.ugSkip = 0;   // v17.99：有接就重新算
  const pay = () => { const his = Math.round(o.gold * agShare(o)); S.gold += o.gold; finAdd('ag', o.gold); payAdd(his); };   // §G2-薪 v22.84（檢查員）：地下委託也一樣，整筆進事務所，他那份月結發
  let ok = true;
  if (o.D) { const r = ratio(h, misD(o)) * compMul(o.comp); ok = winOf(o, winP(r)); }
  // v17.95：沒打鬥的也會出包（25～35%，細心、等級高的比較不會）
  else { const f = o.fail ?? ((UG.find(u => u.k === o.ag) || {}).fail || .3); if (chance(clamp(f - hx(h, 'C') * .1 - (h.lv >= 10 ? .05 : 0), .15, .4))) ok = false; }
  if (ok) {
    pay(); infamyAdd(o.inf, `完成「${o.n.replace('地下委託：', '')}」`, true);
    adj('stress', hx(h, 'H') * 15 + (o.violent ? hx(h, 'A') * 15 : 0)); adj('trust', -hx(h, 'H') * 6);
    if (o.ag === 'ugSabo') { const rv = pick(S.rivals); rv.fame = Math.max(0, rv.fame - 80); }
    if (o.ag === 'ugHit') { h.vice = Math.max(h.vice || 0, 3); h.crime = 'kill'; logLife('接了一件沒有人會說出口的委託'); }
    ev('warn', '地下', `「${o.n}」辦完了，錢已經進帳`);
    if (h.reform) relapse(h, '又被派去做地下委託', true);
  } else {
    infamyAdd(o.inf, `「${o.n.replace('地下委託：', '')}」出包被發現`, true); adj('trust', -6);
    h.ugExpT = `${h.name}辦的「${o.n.replace('地下委託：', '')}」出包，消息傳了出去`; revealScandal('ug', 0, 0);   // v19.21：出包變醜聞（醜聞再加惡名）
    if (o.violent && chance(.3)) injure('heavy', `「${o.n}」出事`);
    S.gold -= o.gold; finAdd('ag', -o.gold); ev('bad', '罰款', `「${o.n.replace('地下委託：', '')}」出包，事務所被罰 ${fmt(o.gold)} 金`);   // v17.95
    if (o.ag === 'ugSmuggle' && chance(.3)) jailHero(h, ri(1, 2), '走私被查獲');
  }
}
// 黑心路線的入口：被找上門
// v17.99：地下委託一直不接，地下商會越來越不耐煩（連續次數 S.ugSkip；接一件就歸零）
function ugSkipped(it){
  if (!S.underworld) return; const h = H(), n = S.ugSkip = (S.ugSkip || 0) + 1, nm = it.n.replace('地下委託：', '');
  if (n === 1) { ev('warn', '地下', `「${nm}」你沒接。送紙條的人只說了一句：「我們記下來了。」`); return; }
  if (n === 2) { const loss = ri(300, 800); S.gold -= loss; finEv(-loss, '地下勢力的破壞'); adj('stress', 10);
    ev('bad', '地下', `地下商會的人半夜上門，砸了事務所的門窗（損失 ${fmt(loss)} 金）。「下次就不是門窗了。」`); if (!offline) say('老闆……他們是認真的'); return; }
  const k = n - 2, mul = 1 + (k - 1) * .5;   // 第 3 次起每多一次加重 50%
  const hurts = [
    () => { const heavy = n >= 6 && chance(.3 + (n - 6) * .1); injure(heavy ? 'heavy' : 'light', '在巷子裡被地下商會的人堵'); adj('trust', -3); },
    () => { addFame(-Math.round(50 * mul)); infamyAdd(Math.round(5 * mul), '地下商會把你的把柄爆給報社', true); },
    () => { const loss = Math.round(rand(500, 900) * mul); S.gold -= loss; finEv(-loss, '地下勢力的破壞'); ev('bad', '地下', `事務所又被砸了一次（損失 ${fmt(loss)} 金）`); },
    () => { adj('stress', Math.round(12 * mul)); adj('mood', -Math.round(10 * mul)); ev('bad', '地下', `${h.name}家門口被潑了紅漆`); },
  ];
  const cnt = n >= 4 ? 2 : 1; [...hurts].sort(() => Math.random() - .5).slice(0, cnt).forEach(f => f());
  ev('bad', '地下', `你已經連續 ${n} 次沒接地下委託，地下商會越來越不耐煩了`);
  if (n >= 5 && !offline && !S.q) quitUnderworld();   // 對方直接「請你出面談談」
}
function enterUnderworld(why){ if (S.underworld) return; S.underworld = 1; S.uwSince = S.day; infamyAdd(5, why, true); pushUg(); }
function quitUnderworld(){
  if (!S.underworld || S.q) return false;
  ask('vQuit', '（你跟地下商會說想抽身。對方笑了：「要走可以，總得留下點什麼。」）', [`付 ${fmt(quitCost())} 金`, '做最後一件委託', '直接翻臉'], {}, 2); return true;
}
const quitCost = () => Math.round(3000 + (S.infamy || 0) * 60);
// 和地下世界有關的問答
Object.assign(QH, {
  uwDebt(i){ if (i === 0) { S.loan = Math.max(0, S.loan - 1500); enterUnderworld('用勇者的身手抵高利貸'); } else { adj('stress', 10); addFame(-20); ev('warn', '討債', '討債的人在村子裡大聲嚷嚷，大家都知道你欠錢了'); } },
  vPropose(i){ if (i === 0) { enterUnderworld('勇者介紹了地下的門路'); adj('trust', 4); say('交給我，你不會後悔的'); } else { adj('trust', -2); say('……好吧'); } },
  vCrime(i, d){ const h = H();
    if (i === 0 || i < 0) { infamyAdd(8, `包庇勇者${h.name}的罪行`, true); enterUnderworld('包庇勇者，被人抓住了把柄'); adj('trust', 6); return; }
    if (i === 1) { jailHero(h, ri(6, 18), '被交給公會'); adj('trust', -25); repAdd(1, '把犯錯的勇者交給公會'); return; }
    if (h.trust >= 55 || hx(h, 'H') > .5) { jailHero(h, ri(3, 8), '自首，審判前就悔改，獲得減刑'); h.reform = { st:1, since:S.day }; adj('trust', 8); }
    else { say('自首？你在開玩笑吧'); adj('trust', -8); infamyAdd(4, '勇者的罪行傳了出去', false); addFame(-40); } },
  vWanted(i, d){ const h = H();
    if (i === 0 || i < 0) { jailHero(h, d.kill ? ri(36, 60) : ri(18, 36), '你把他交了出去'); adj('trust', -30); return; }
    infamyAdd(15, `包庇通緝犯${h.name}`, true); enterUnderworld('包庇通緝犯'); adj('trust', 10); h.wanted = 1; },
  vAudit(i){ const h = H();
    if (i === 0 || i < 0) { const f = 300 + (S.accomp || []).length * 80; S.gold -= f; finEv(-f, '王國稽查罰款'); addFame(-50); S.infamy = Math.max(0, S.infamy - 20); repAdd(3, '配合王國稽查'); ev('warn', '稽查', `你配合調查，繳了 ${fmt(f)} 金罰款`); return; }
    if (i === 1) { if (chance(.4)) { addFame(-150); infamyAdd(15, '銷毀帳本被發現', true); ev('bad', '稽查', '銷毀帳本的事被發現了，全王國都在罵你的事務所'); } else infamyAdd(5, '銷毀帳本', true); return; }
    jailHero(h, 24, '替事務所頂罪'); adj('trust', -40); S.infamy = Math.max(0, S.infamy - 25); S.accomp = S.accomp || []; S.accomp.push({ d:S.day, t:`讓${h.name}替事務所頂罪` }); },
  vQuit(i){
    if (i === 0) { const c = quitCost(); if (S.gold < c) { sys('錢不夠，對方不收'); return; } S.gold -= c; finEv(-c, '跟地下商會斷關係'); S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); ev('good', '抽身', '你付了錢，和地下商會斷了關係'); return; }
    if (i === 1) { const h = H(), u = UG.find(x => x.k === 'ugGuard'); S.agTasks.push({ id:S.day * 100 + 98, ag:u.k, ug:1, inf:u.inf, violent:1, last:1, n:'地下委託：最後一件事', days:1, D:Math.round(powerS(h) * 1.2), z:2, fame:0, gold:0, share:0, until:S.day + 6 }); S.quitAfter = 1; ev('warn', '抽身', '對方給了最後一件委託，做完就放你走'); return; }
    addFame(-100); infamyAdd(10, '翻臉後，地下商會把你的把柄公開了', true); S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); ev('bad', '抽身', '你直接翻臉。地下商會把你的把柄公開了'); },
  vWhistle(i, d){ const h = H();
    if (i === 0) { adj('trust', 8); S.agTasks = S.agTasks.filter(t => !t.violent); ev('good', '收手', `你答應${h.name}不再碰這種事`); return; }
    addFame(-120); infamyAdd(12, `${h.name}向公會舉報了事務所`, true); S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); die(`受不了事務所的黑幕，向公會舉報後離開`, 'left'); },
});
['vCrime', 'vWanted', 'vAudit', 'vQuit', 'vWhistle'].forEach(k => BIG_Q.add(k));

// 名聲的好處：更好的新人（換代、招募）
function fameRecruit(list){
  return list.map(n => {
    if (S.fame >= 450) n.trust = clamp(n.trust + 10, 5, 95);
    if (S.fame >= 1200 && chance(.5)) { const good = ['genius', 'lucky', 'iron', 'social'].filter(p => PERKS[p] && !n.perks.includes(p)); if (good.length) n.perks.push(pick(good)); }
    return n;
  });
}


const EVT = { hid:['隱藏事件', '#2a2440'], vCrime:['罪行', '#3a1e24'], vWanted:['通緝令', '#3a1e24'], vAudit:['王國稽查', '#2e2a1e'], vQuit:['抽身', '#2a2030'], vWhistle:['吹哨', '#3a1e24'], draft2:['王國徵召', '#2e2a1e'], kidnap:['急報', '#3a1e24'], raid:['魔物闖村', '#3a1e24'], draft:['徵召令', '#2e2a1e'], love:['心事', '#3a2440'], propose:['求婚', '#3a2440'], scandal:['醜聞', '#2a2a30'], retire:['退休', '#3a2e1e'],
  family:['家書', '#1e2a3a'], plague:['流行病', '#1e2e2a'], crisis:['周轉不靈', '#2e1e1e'], reveal:['真心話', '#2a2440'], tStrat:['武鬥大會', '#2e2a1e'], tAdv:['武鬥大會', '#2e2a1e'] };
// v14.4：大事件選項的後果提示——他越信任你，說得越清楚
const HINT = {
  draft2:(d, h) => [['他要去邊境，可能受傷', '名聲大跌，他會很感激'], ['駐守 3 個月，危險度看他的實力', '名聲 -80、信任 +8，下次徵召會提早來']],
  draft:(d, h) => [['他要去邊境，可能受傷', '花錢，他會感激', '名聲大跌，他會很感激'], ['駐守 3 個月，危險度看他的實力', `事務所付 ${fmt(d.fine || 0)}、信任 +5`, '名聲 -60、口碑 +4、信任 +8']],
  kidnap:(d, h) => { const dg = d.z != null ? danger(ratio(h, cellD0(d.z, 0))).n : '有風險'; return [['他可能受傷，也可能救不回來', '花錢，大概救得回來', '朋友可能遇害，他會失望'], [`他親自去，對他來說「${dg}」`, '七成救得回來', '六成會遇害、信任 -6']]; },
  love:(d, h) => { const n = npc(d.id), p = n ? Math.round(clamp(n.aff / 100 + .1, 0, 1) * 100) : 50; return [['成不成看對方的心意', '他會失落、有點不滿', '交給他自己'], [`對方答應的機率約 ${p}%`, '心情 -12、信任 -4（他也可能不聽）', `他會自己去告白，機率約 ${p}%`]]; },
  propose:(d, h) => [['事務所出錢，他會很感激', '他會失落', '用他自己的錢，他會覺得你不夠意思'], ['婚禮辦成、信任 +10', '心情 -10、信任 -5', `他要出 300（他現在有 ${fmt(h.wallet)}）、信任 -2`]],
  retire:(d, h) => [['他會退休，這一代結束', '只能留一次，看他信不信任你'], ['走之前先一起做最後一件事', `留得住的機率約 ${Math.round(clamp(h.trust / 100 + .1, .15, .9) * 100)}%，多做半年到一年`]],
  scandal:(d, h) => { const a = d.att || 'sorry';   // v17.77：照他的態度
    return [[a === 'unfair' ? '他覺得自己沒錯，會很不服氣' : a === 'shrug' ? '名聲少扣一些，他無所謂' : '他會接受，名聲少扣一些', '花錢壓新聞，之後可能又爆出來', a === 'unfair' ? '他會覺得連你都不信他，很可能離開' : '他會非常受傷，可能離開', a === 'unfair' ? '名聲扣多一點，他會非常感激' : a === 'shrug' ? '名聲扣多一點，他覺得本來就沒事' : '名聲扣多一點，他會很感激', '贏了討回公道，輸了賠錢'],
      [a === 'unfair' ? '名聲傷害減半、口碑 +2、信任 -10、心情 -15' : a === 'shrug' ? '名聲傷害減半、口碑 +2、信任 -2' : '名聲傷害減半、口碑 +2、信任 +3', '名聲傷害只剩一成，三成機率之後又爆', a === 'unfair' ? '信任 -40、口碑 -12，一半機率他會離開' : '信任 -30、口碑 -12，四成機率他會離開', `名聲多扣三成、口碑 +6、信任 +${a === 'unfair' ? 20 : a === 'shrug' ? 8 : 15}${a === 'unfair' && !d.fake && h.trust >= 90 ? '；三成機率之後被拆穿' : ''}`, '大約六成會贏：對方賠錢、名聲掉；輸了你賠錢']]; },
  family:(d, h) => [['他會趕回去，大概來得及', '可能來不及見最後一面', '他會恨你'], ['回家 2 週、信任 +8', '一半機率沒趕上：心情 -30、信任 -10', '信任 -20 以上，一半機率家人就這樣走了']],
  plague:(d, h) => [['他會很快好起來', '可能惡化'], ['健康 +40、信任 +6', '三成五機率惡化，嚴重時可能病逝']],
  crisis:(d, h) => [[/* §I4-4：旁白在問，不看信任，一律寫清楚（evPage 用第二組） */'設施會少一級', '之後每月要還錢', '事務所從頭開始'], [Object.values(S.office).some(v => v > 0) ? '賣掉等級最高的設施，拿回一半的錢' : '沒有設施可以賣，會改成借高利貸', `拿到 1,500，之後每月還 ${LOAN_PAY}，共 2,200`, '名聲、設施、代表作全部歸零']],
  reveal:(d, h) => [['他會很開心', '他會受傷', '他會很壓抑'], ['信任 +10、心情 +10', '信任 -8', '心情 -10、壓力 +8，「忠於自己」的遺憾變重']],
  raid:(d, h) => { const r = power(h) * sgD() / zD(Math.min(topZ(), bestSafeZone() + 1)), p = Math.round(clamp(.35 + r * .4 + (isFr('mayor') ? .1 : 0), .2, .9) * 100); return [['可能受傷，守住了會很有名', '村子可能有人遇害'], [`守住的機率約 ${p}%，失敗會受傷`, '三成五機率有村民遇害']]; },
  tStrat:(d, h) => [['比較不容易受傷', '一般打法', '比較容易贏，也容易重傷'], ['戰力 ×0.9，輸了兩成會受傷', '戰力 ×1，輸了四成會受傷', '戰力 ×1.15，輸了七成會受傷、更容易重傷']],
  tAdv:(d, h) => HINT.tStrat(d, h),
};
let evShown = null;
// v17.76 大事件的大圖：全身 Q 版（16×16 放大 3 倍）放左下，表情泡泡（放大 2 倍）放右上（不蓋臉），整張用 CSS 放大
function evFig(c, h, e){ if (!c || !h) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  g.drawImage(kenCrop(h, e), KEN_OX, KEN_OY + 1, 16, 16, 2, 30, 48, 48);
  const nm = e !== 'normal' && EMO_OF[e]; if (nm) { const s = emoStrip(nm); if (s) { const i = s.e.n > 1 ? ART_STILL(s) : 0; g.drawImage(s.cv, i * s.e.w, 0, s.e.w, s.e.h, 90 - s.e.w * 2, 0, s.e.w * 2, s.e.h * 2); } } }
function evPage(){
  if (MTURN === 2 && S.q && S.q.mt) return;   // §J5-序
  if (BYS || $('evp').classList.contains('bylt')) return;   // v21.56：道別、信、墓園演到一半，先等
  { const q0 = S.q; if (q0 && evShown !== q0 && typeof bigAsk === 'function' && !$('end').classList.contains('on') && !$('dying').classList.contains('on') && !$('mission').classList.contains('on') && bigAsk(q0)) { evShown = q0; return; } }   // v19.15：對得到大事台詞的問答，改成劇場演
  if (S.q && S.q.key === 'hid' && evShown !== S.q) { if (!offline && typeof hidPage === 'function') hidPage(S.q); return; }   // §I7-13：隱藏事件開自己的整頁（hidplay.js）；現在開不了（剛開遊戲、有小卡）的它會再試
  if (typeof hidPageOn === 'function' && hidPageOn()) return;   // 整頁還在演結尾：別的大事等它收掉
  const q = S.q; if (!q || !BIG_Q.has(q.key) || evShown === q || offline || $('end').classList.contains('on') || $('dying').classList.contains('on')) return;
  evShown = q; const h = H(), sys0 = q.text.startsWith('（'), [tt, bg0] = EVT[q.key] || ['大事', '#22283a'], bg = bg0;
  // v17.76 大事件新版（design-wip design/ui/草圖_大事件.png）：事件色場景＋大大的勇者＋表情泡泡；粗框紙卡、金框選項、和主畫面一樣的倒數條
  const tot = qTot(q), rem = q.rem != null ? q.rem : tot, lv = q.key === 'crisis' || h.trust >= 70 ? 2 : h.trust >= 40 ? 1 : 0, hs = HINT[q.key] ? HINT[q.key](q.data || {}, h) : null;
  $('evp').innerHTML = `<div class="evs" style="background:${bg}">
      <div class="pb evtag"${TIPA('驚嘆', tt, '要你做決定的大事')}>${IC('驚嘆', 2)}<b>${tt}・${esc(h.name)}</b></div>
      <div class="pb evdue"${TIPA('時間', '還能想多久', '過了這幾個月沒回答，' + pron(h) + '會自己決定')}>${IC('時間', 2)}<b>${typeof qWaits === 'function' && qWaits(q) ? '等你回答' : `剩 ${Math.max(0, q.until - S.day) + 1} 月`}</b></div>
      <canvas id="evFig" width="90" height="78" aria-label="${esc(h.name)}"></canvas></div>
    <div class="evb">
      ${q.key === 'scandal' && q.data && q.data.si != null && typeof scNewsHTML === 'function' ? scNewsHTML(q.data, h) : q.key === 'scandal' && q.data && q.data.head ? `<div class="pb ns evnews"${TIPA('近況', '報紙', '外面現在在傳的事')}>${IC('近況', 2)}<b>${esc(q.data.head)}${q.data.leak ? '。而且有人爆料你花錢壓新聞' : ''}</b></div>` : ''}
      <div class="pb ns evbox">${sys0 ? '' : `<span class="evn">${esc(h.name)}</span>`}<div>${esc(sys0 ? q.text.replace(/^（|）$/g, '') : q.text)}</div></div>
      ${hs && q.key !== 'crisis' ? `<div class="evh"><span class="num s"${TIPA('信任', trustTxt(h), '信任 40 以上才會說後果，70 以上會說清楚' + (q.key === 'scandal' ? '；90 以上看得出他是不是在說謊' : ''))}>${IC('信任', 2)}</span><span class="mu f14">${q.key === 'scandal' && q.data && q.data.att === 'unfair' && h.trust >= 90 ? (q.data.fake ? '他看起來是真的冤枉' : '他眼神有點閃躲') : ['看不出後果', '只透露大概', '把話說清楚了'][lv]}</span><span${TIPA('問號', '他說了多少', '他說的話透露多少，看他信不信任你：信任 40 以上才會說後果，70 以上會說清楚。')}>${IC('問號', 2)}</span></div>` : ''}
      ${q.key === 'scandal' && q.data && q.data.si != null && typeof scCluesHTML === 'function' ? scCluesHTML(q.data, h) : ''}
      <div class="evo">${q.opts.map((o, i) => { const pr = optPoor(o, q, i); return `<button class="pb au opt2${pr ? ' qpoor' : ''}" data-ea="${i}"${pr ? ' aria-disabled="true"' : ''}><b>${esc(optTx(o)[0])}</b>${pr ? '<small class="cr">錢不夠</small>' : ''}${hs && lv && hs[lv - 1][i] ? `<small class="${lv === 2 ? 'cg' : 'co'}">${esc(hs[lv - 1][i].replace(/他/g, pron(h)))}</small>` : ''}</button>`; }).join('')}</div>
      <div class="qtime evq"${TIPA('時間', '限時回答', `時間到了，${pron(h)}會自己決定`)}>${IC('時間', 2)}<span class="pbar"><i id="evBar" style="width:${rem / tot * 100}%"></i></span><b id="evCd">${Math.ceil(rem / 1000)} 秒</b></div>
      <button class="pb ns evl" id="evLater">晚點再回答</button></div>`;
  $('evp').classList.add('on'); $('evp').scrollTop = 0; $('evp').onclick = null; evFig($('evFig'), h, EV_EXPR[q.key] || exprOf(h));
  const hidA = q.key === 'hid' && q.data && typeof hidArtStart === 'function' && hidArtStart(q.data.id);   // v20.97：隱藏事件照地點畫場景（js/hidart.js）
  if (!hidA && typeof evBgStart === 'function') evBgStart(q.key);   // v22.41（試跑 12/16）：大事也畫場景，他的大圖站在前面
  $('evp').querySelectorAll('[data-ea]').forEach(b => b.onclick = () => { if (S.q === q && optPoor(q.opts[+b.dataset.ea], q, +b.dataset.ea)) { toast('錢不夠'); return; }   /* v21.94 */ if (!hidA || S.q !== q) $('evp').classList.remove('on'); if (S.q === q) { const nt = optTx(q.opts[+b.dataset.ea] || '')[1]; hidLastLine = ''; answer(+b.dataset.ea); if (nt) toast(nt);
    if (hidA) { if (!hidArtReact(+b.dataset.ea, hidLastLine)) $('evp').classList.remove('on'); } } });   // 選完：主角換小動作，點一下才關
  $('evLater').onclick = () => $('evp').classList.remove('on');
}

// ---------- 底部頁籤 ----------　§K1 §K4 §K0
let sheetT = null, hexSel = null;
const SUBS = {
  hero:[['state', '檔案'], ['gear', '裝備與寶物'], ['ppl', '人際'], ['album', '相簿'], ['promise', '約定本']],   // v19.8（K4-1）：5 頁；舊頁 mind／life／charm／care／caravan／ledger／pplall 留著從按鈕進去
    // v19.0：書籤「勇者」＝原本的他＋人際（K4-0）   // v17.23：標籤縮短，手機上五個都放得下
  quest:[['q', '委託'], ['sch', '排程'], ['biz', '跑業務'], ['book', '案件簿']],   // v19.8（K4-2）   // v17.66：排程和接任務合成一頁
  gear:[['mat', '素材'], ['pot', '藥水'], ['chest', '寶箱'], ['smith', '鐵匠'], ['proc', '加工'], ['shop', '商店']],   // v19.7（K4-4）：倉庫 6 個小標籤；原本的裝備、照顧、商隊先放在「勇者」（第 7 批照 K4-1 重做）   // v18.47：素材   // v17.59：「他自己買的」搬到勇者檔案生平
  office:[['fac9', '設施'], ['asst', '人手'], ['vault', '寶物庫'], ['fame', '名聲'], ['money', '收支'], ['gens', '歷代']],   // v19.10（K4-3）：事務所 6 頁   // v19.0：旗下藝人取消、對手只比名聲
  set:[['set', '遊戲'], ['save', '存檔和其他']],   // v21.02（設定甲）：拆兩個小分頁
  agent:[['me', '經紀人'], ['cls', '上課']],   // v20.23：上課從經紀人資料拆出來（選單 › 經紀人 › 上課）
  mail:[['news', '公告'], ['gift', '禮物']],   // §K2-12 信箱（mailbox.js）
  menu:[['menu', '選單']],   // v19.9（經-4）：點左上你的小頭像
};
// v20.23（開發者「改成開羅那種選單」，草圖 ~/Desktop/勇者草圖_選單）：最下面四顆拿掉，右下一顆「選單」；打開一面大按鈕分五區，點一顆直接打開，上面一排是它的分支
// 每顆按鈕的分支：[哪一個面板, 哪一頁, 名字]；同一顆按鈕可以跨面板（倉庫裡的寶物庫在事務所面板）
const MB_G = ['案子', '裝備', '勇者', '事務所', '', '其他'];   // v22.13（開發者 12/15 選「重新分區・照關係圖連著做的事分」，草圖_選單照關係圖分區；「照顧他」改叫「勇者」）：每區 4 顆
// 原本（v21.09）：   // v21.09（開發者 12/9「選單很凌亂找不到東西」，選甲：照「這是誰的事」分 4 區，草圖 F）
const MB = {
  hero:{ g:2, n:'狀態', ic:'狀態卡', tabs:[['hero', 'state', '狀態'], ['hero', 'mind', '個性'], ['hero', 'life', '生平']] },
  equip:{ g:1, n:'裝備', ic:'戰力', tabs:[['hero', 'gear', '身上裝備']] },
  care:{ g:2, n:'照顧', ic:'急救箱', tabs:[['hero', 'care', '照顧']] },   // v21.09：原本藏在「裝備 › 照顧用品」；藥水搬去倉庫
  ppl:{ g:2, n:'人際', ic:'兩個人', tabs:[['hero', 'ppl', '身邊的人'], ['hero', 'ledger', '人情帳']] },   // v21.09：全部名冊從「身邊的人」最下面進去
  mem:{ g:2, n:'回憶', ic:'生平', tabs:[['hero', 'album', '相簿'], ['hero', 'promise', '約定本'], ['hero', 'mem', '回憶']] },
  q:{ g:0, n:'委託', ic:'任務', tabs:[['quest', 'q', '可接的'], ['quest', 'done', '已完成']] },   // v22.14（開發者 12/15「委託不用顯示進行中，排程裡面就有顯示了，委託主要是看有什麼任務」）   // v21.09：結案紀錄併進已完成
  sch:{ g:0, n:'排程', ic:'排程', tabs:[['quest', 'sch', '排程']] },   // v21.10：方針併進排程頁
  biz:{ g:0, n:'業務', ic:'說話', tabs:[['quest', 'biz', '業務']] },   // v21.85：「交際」跟「人際」太像，改叫業務（開發者 12/13）；地下門路併進「地下勢力」的小卡
  book:{ g:0, n:'案件簿', ic:'案件本', tabs:[['quest', 'book', '線索板'], ['quest', 'hid', '傳聞']] },
  office:{ g:3, n:'事務所', ic:'事務所', tabs:[['office', 'fac9', '設施'], ['office', 'asst', '人手'], ['office', 'gens', '歷代', () => !featOn('gens')]] },   // v21.09：動態搬進鈴鐺
  fin:{ g:3, n:'錢', ic:'金幣疊', tabs:[['office', 'money', '收支']] },
  fame:{ g:3, n:'名聲', ic:'名聲', tabs:[['office', 'fame', '名聲'], ['office', 'comp', '對手']] },   // v21.09：對手動向＋同業排名合成「對手」
  me:{ g:3, n:'經紀人', ic:'名牌', tabs:[['agent', 'me', '我的資料'], ['agent', 'cls', '上課', () => !featOn('cls')]] },   // v21.09：我的資料、上課合成一顆
  ware:{ g:1, n:'倉庫', ic:'寶物', tabs:[['gear', 'mat', '素材'], ['gear', 'pot', '藥水'], ['gear', 'chest', '寶箱'], ['gear', 'tkt', '票券', () => !tktOn()] /* §K4-券 */, ['office', 'vault', '寶物庫', () => typeof vault === 'function' && !Object.keys(vault()).length /* v22.83（AI 試跑 v22.80 第 31 步：一進倉庫就四個分頁）：寶物庫有東西才出現 */]] },
  craft:{ g:1, n:'打造', ic:'鐵匠', tabs:[['gear', 'smith', '鐵匠'], ['gear', 'proc', '加工', () => typeof featOn === 'function' && !featOn('smx') /* v22.70：加工等鐵匠進階的翻頁卡開了才有 */]] },
  shop:{ g:1, n:'商店', ic:'金幣', tabs:[['gear', 'shop', '買東西'], ['gear', 'day', '今天的貨', () => !(typeof dshOn === 'function' && dshOn())] /* §K4-店 */, ['gear', 'sell', '賣東西'], ['gear', 'gem', '鑽石', () => !GEM.open()] /* §K4-鑽 */, ['gear', 'aucp', '拍賣預告', () => !(typeof cnOn === 'function' && cnOn('auction'))], ['hero', 'caravan', '商隊', () => !(S.mt && S.mt.caravan)]] },   // v21.09：商隊來了才多一個分頁
  mini:{ g:5, n:'小地圖', ic:'地圖', tabs:[], fn:() => { closeSheet(); MAPZ = null; cellCard('view'); } },
  mail:{ g:5, n:'信箱', ic:'信箱', tabs:[['mail', 'news', '公告'], ['mail', 'gift', '禮物', () => !mlGemOn()]] },   // §K2-12（方絢 12/25）：mailbox.js
  set:{ g:5, n:'設定', ic:'設定', tabs:[['set', 'set', '遊戲'], ['set', 'save', '存檔和其他']] },
};
function setPlan(v){ const h = H(); qSel = null; if (v !== S.plan) { if (dw(h, 'order') && S.day - (S.planSet || -99) < 3) adj('mood', -3); S.planSet = S.day; if (S.pinCell && S.pinCell.mat) S.pinCell = null;   /* §E3-10：你後來改了安排，叫他去打零件那件就算了 */ } S.plan = v; addMsg('me', S.plan ? `之後主要去${ZONES[S.plan - 1].n}吧` : '這陣子好好休息'); renderAll(); }   // 沒排程時去哪（排程頁、小窗共用）
let mbK = null, qDo = () => {};   // qDo：排程裡往前排／拿掉（排程頁和月份小窗共用）   // 現在是從選單哪一顆按鈕打開的（null＝舊的面板，例如設定）
// v22.11（開發者 12/15 選丙＋草圖「可以」）：頁面之間快速跳轉。NAVB＝一路跳過來的頁（◀ 回剛剛那頁）；REL＝每顆按鈕上方那排「相關」
let NAVB = [], NAVK = 0;
function navPush(t, sb){ const pk = sheetT && sheetT !== 'menu' ? mbK : null, nk = t === 'menu' ? null : mbFind(t, sb || sub[t] || (SUBS[t] ? SUBS[t][0][0] : ''));
  if (NAVK) { NAVK = 0; return; } if (!pk) { NAVB = []; return; } if (!nk || nk === pk) return;
  NAVB = NAVB.filter(x => x.k !== nk); NAVB.push({ t:sheetT, s:sub[sheetT], k:pk }); if (NAVB.length > 6) NAVB.shift(); }
function navBack(){ const x = NAVB.pop(); if (!x) { openSheet('menu'); return; } NAVK = 1; openSheet(x.t, x.s); }
const REL = {   // 照「頁面關係圖」①素材變裝備 ②寶箱和寶物 ③買賣
  ware:[['craft', 'gear', 'smith', '打造', '鐵匠'], ['shop', 'gear', 'sell', '賣東西', '金幣'], ['equip', 'hero', 'gear', '他的裝備', '戰力']],
  craft:[['ware', 'gear', 'mat', '倉庫', '寶物'], ['equip', 'hero', 'gear', '他的裝備', '戰力'], ['shop', 'gear', 'shop', '商店', '金幣']],
  shop:[['ware', 'gear', 'mat', '倉庫', '寶物'], ['equip', 'hero', 'gear', '他的裝備', '戰力'], ['craft', 'gear', 'smith', '打造', '鐵匠']],
  equip:[['craft', 'gear', 'smith', '打造', '鐵匠'], ['ware', 'office', 'vault', '寶物庫', '寶物'], ['ware', 'gear', 'chest', '寶箱', '寶物'], ['shop', 'gear', 'shop', '商店', '金幣']],
  // v22.12（開發者 12/15 草圖「其他幾條相關那排」「可以」）：關係圖 ④照顧他 ⑤接案子 ⑥事務所 ⑦回憶和約定
  hero:[['care', 'hero', 'care', '照顧', '急救箱'], ['ware', 'gear', 'pot', '藥水', '寶物'], ['equip', 'hero', 'gear', '他的裝備', '戰力']],
  care:[['hero', 'hero', 'state', '狀態', '狀態卡'], ['ware', 'gear', 'pot', '藥水', '寶物'], ['shop', 'gear', 'shop', '商店', '金幣']],
  mem:[['hero', 'hero', 'state', '狀態', '狀態卡'], ['sch', 'quest', 'sch', '排程', '排程']],
  q:[['biz', 'quest', 'biz', '業務', '說話'], ['sch', 'quest', 'sch', '排程', '排程'], ['fin', 'office', 'money', '收支', '金幣疊']],
  biz:[['q', 'quest', 'q', '委託', '任務'], ['me', 'agent', 'me', '經紀人', '名牌'], ['sch', 'quest', 'sch', '排程', '排程']],
  sch:[['q', 'quest', 'q', '委託', '任務'], ['biz', 'quest', 'biz', '業務', '說話'], ['mem', 'hero', 'promise', '約定本', '生平']],
  fin:[['office', 'office', 'fac9', '設施', '事務所'], ['q', 'quest', 'done', '已完成', '任務'], ['fame', 'office', 'fame', '名聲', '名聲']],
  fame:[['q', 'quest', 'q', '委託', '任務'], ['fin', 'office', 'money', '收支', '金幣疊'], ['me', 'agent', 'me', '經紀人', '名牌']],
  office:[['fin', 'office', 'money', '收支', '金幣疊'], ['fame', 'office', 'fame', '名聲', '名聲']],
  me:[['biz', 'quest', 'biz', '業務', '說話'], ['fame', 'office', 'fame', '名聲', '名聲']] };
// v22.27（介面整理 ①頁首變薄）：「相關」那排從面板上面搬到清單最下面一行（cards.js ckRelFoot 畫），上面那條 #shR 一直收著
let REL_L = [];
function relRow(){ const e = $('shR'); REL_L = (mbK && REL[mbK] || []).filter(x => featOn(x[0])); if (sheetT === 'quest' && SS('biz') && typeof bzNb === 'function' && bzNb()) REL_L = [];   /* v22.70：教學期間業務頁不列「相關」 */ if (e) { e.hidden = true; e.innerHTML = ''; } }
function relGo(i){ const x = REL_L[i]; if (!x) return; if (x[1] === 'gear' && x[2] === 'smith' && typeof SM !== 'undefined') SM.tab = 'make'; openSheet(x[1], x[2]); }
const mbFind = (t, s) => Object.keys(MB).find(k => MB[k].tabs.some(x => x[0] === t && x[1] === s)) || null;
const MB_ORD = ['biz', 'q', 'sch', 'book', 'equip', 'ware', 'craft', 'shop', 'hero', 'care', 'ppl', 'mem', 'fin', 'fame', 'office', 'me', 'mini', 'set'];   // v22.13：選單裡的排法
const MB_BD = { ppl:'ppl', q:'quest', office:'office', fame:'fame', ware:'gear', shop:'shop', mail:'mail', set:'set' };   // 選單哪一格掛哪個數字
const BDG = {};
function menuView(){ const grp = gi => `<span class="mng">${MB_G[gi]}</span><div class="mngr${gi === 5 ? ' two' : ''}">${MB_ORD.filter(k => MB[k] && MB[k].g === gi && featOn(k)).map(k => { const b = MB[k], lk = b.lock && b.lock(), bd = MB_BD[k] && BDG[MB_BD[k]];
    return `<button class="pb ns mnb${lk ? ' lk' : ''}" data-mb="${k}" ${lk ? 'disabled' : ''}>${IC(b.ic, 3, !!lk)}<b>${b.n}</b>${lk ? `<small>${lk}</small>` : ''}${bd && bd[0] && !(bd[0] === '新' && typeof fnwAt === 'function' && fnwAt(k)) /* 左上已經有「新」，右上不再寫一次 */ ? `<i class="bdg on ${bd[1] || ''}">${bd[0]}</i>` : ''}${typeof fnwAt === 'function' && fnwAt(k) ? '<i class="bdg on y nwl">新</i>' /* §K0-1-3 */ : ''}</button>`; }).join('')}</div>`;
  return `<div class="mnu">${[0, 1, 2, 3].filter(g => Object.keys(MB).some(k => MB[k].g === g && featOn(k))).map(grp).join('')}${menuLockView()}</div>`; }   // 買賣、經紀人各兩顆，並排一列
// v22.27（介面整理 ②）：還沒開的功能不再只寫「還有幾樣」，變淡排在最下面「🔒」那條線下面，一樣一行寫怎樣才會開（條件照 FEAT 和 featTick 實際在算的：先到先開）
const FEAT_C = { 1:'他第一次把素材或寶箱放進倉庫', 2:'倉庫的素材夠做一件裝備', 7:'公會布告欄的案子都接完', 4:'事務所的錢夠蓋第一個設施', 5:'在村子裡聽到第一則傳聞' };
function featHow(f){ if (rankOf() >= (f.rk || f.r) || S.day >= f.m || f.c && f.c()) return '快開了，一週開一樣';   /* v23.07（Duet v23.06：寫「等一下就開」卻等了好幾週）：照實寫一週開一樣 */   // 檢查員：條件到了、featTick 還在等（有問題沒答、小卡開著）
  const lw = Math.max(1, f.m * WK - dk()), left = lw >= WK ? `${Math.ceil(lw / WK)} 個月後` : `${lw} 週後`, a = [FEAT_C[fid(f)], `事務所第 ${(f.rk || f.r) + 1} 級` /* §K0 v23.07（Duet v23.06 第 2 局 89-22：勇者 Lv3 還寫「第 2 級」，看成勇者等級）：寫明是事務所的等級 */, left].filter(Boolean);   // 同上：「1 個月後」不會往下數 → 剩不到一個月寫幾週
  return a.join('或') + '開'; }   // v22.66（12/18 討論決定 10）：「先到先開」看不懂、會斷行 → 「第 2 級或 1 個月後開」
function menuLockView(){ if (!S || !S.featNew || (typeof tNew === 'function' && tNew())) return '';   /* v22.65：新手第一個月不列「還沒開」，一次只看到開了的 */ const R = FEAT.map(f => [f, MB_ORD.filter(k => MB[k] && f.k.includes(k) && !featOn(k))]).filter(x => x[1].length);
  if (!R.length || typeof ckRow !== 'function') return '';
  return `<span class="mng mnglk">${IC('鎖', 1)} 還沒開</span><div class="ckl mnlk">${R.map(([f, ks]) => ckRow(`<span class="ckic">${IC(MB[ks[0]].ic, 3, true)}</span>`, ks.map(k => MB[k].n).join('・'), featHow(f), '', 0)).join('').replace(/class="pb ns bzp ckr"/g, 'class="pb ns bzp ckr off"')}</div>`; }
// v20.45（開發者 12/7「像開羅遊戲一樣一個一個慢慢打開」，K0 依推薦）：事務所升級或玩到第幾個月，先到先開；開的時候跳「新功能」卡片。
// 舊存檔（沒有 S.featNew）全部直接開。商隊、地下門路照舊碰到才開；歷代第一次換代才開。
const FEAT = [
  // v22.23（新手試玩 12/16「全修」④）：倉庫也改「碰到才開」：他第一次把素材或寶箱放進倉庫就開，第 3 個月照舊當保底
  // v22.65（開發者 12/17「一次只開一個東西」「玩家是新手，不可以一次塞太多資訊」→ 選「照提案改」，提案 新手第一個月/一次只開一個東西_提案.md）：一個功能一列、一張卡；錢、名聲、上課、對手從原本那列拆出來（id 是存檔裡記的號碼，r 還是事務所要升到幾級）
  // d＝卡片上那一句；p＝帶你按進去之後他講的那一句
  { r:1, m:2,  c:() => (S.ware || []).length > 0 || Object.values(S.mat || {}).some(v => v > 0) /* v23.06（第一階段檢查第 23 條，方絢選「改成他回村子後才開倉庫」）：等他第一次帶東西回村子、倉庫裡真的有東西才開（原本 v22.73 撿到就開，白天打開倉庫是空的；第一個月已經不會受傷躺診所，不會拖太久） */, k:['ware'], t:'倉庫', d:'撿回來的素材、寶箱放這裡', p:'我撿回來的東西都放這裡。', pg:['撿到的素材和寶箱，會自動放進倉庫。', '打造裝備要用的素材，也從這裡拿。', '選單裡多了「倉庫」，想看再點。'] },
  { id:8, r:1, m:1, k:['fin'],  t:'錢',   d:'每個月賺多少、花多少', p:'每個月的進出都記在這裡。', pg:['每個月賺多少、花多少，都記在這裡。', '月底結一次帳，看這個月賺了沒。', '選單裡多了「錢」，想看再點。'] },   // 第 2 個月初（看過第一張月結卡）才開
  { id:9, r:1, m:2, k:['fame'], t:'名聲', d:'名聲，和別家排第幾', p:'名聲越高，找上門的案子越好。', pg:['事務所做得好，名聲就會變高。', '名聲越高，找上門的案子越好。', '選單裡多了「名聲」，想看再點。'] },
  // v22.22（開發者 12/16 選甲「碰到才開＋保底」）：打造＝倉庫的素材夠做一件就開（鐵匠鋪買得到的鐵錠皮革不算），最晚第 2 個月
  { r:2, m:2,  k:['craft'], c:() => !((typeof t1On === 'function' && t1On()) && wkOf() < 2) /* v22.58：新手第一個月第 3 週才開 */ && !((typeof tNew === 'function' && tNew()) /* v23.09（第二輪第 13 條）：第 2 個月也等錢夠 */ && typeof t1CraftPay === 'function' && !t1CraftPay()) /* v23.06：錢不夠做那件時，卡也先不跳（卡說要帶你去） */ && typeof smLack === 'function' && !!H() && CRAFT_SLOTS.some(sl => (sl !== 'sub' || subOf(H())) && smLack(sl, 0) === 0), t:'打造', d:'用素材請鐵匠做裝備', p:'素材夠的那件點它就能做，缺的零件可以順便買。' },
  // v21.67（開發者 12/13 選甲「布告欄的案子第一次接完就開」）：升級（rk）、第 6 個月照舊當保底
  { r:7, rk:3, m:6, k:['biz'], c:() => !S.needPick && !(typeof t1On === 'function' && t1On()) && !(S.offers || []).some(o => !o.post) ||   /* v22.70：新手第一個月布告欄只有 1 件，接完空了也不提早開業務，照第 4 週開 */ (typeof t1On === 'function' && t1On() && wkOf() >= 3 && (tutHas('d', 3) || tutHas('k', 3))),   /* 開發者 12/17「一定發生」：新手第一個月第 4 週布告欄沒接完也開業務 */ t:'業務', d:'自己出門談案子', p:'選一個地方，出門去談。' },
  { r:3, m:6,  k:['ppl'], c:() => !!(S.tut && S.tut.ppl) /* v22.58：新手第一個月約吃飯碰到小莎就開 */, t:'人際', d:'他認識的人', p:'我在村裡認識的人都在這裡。', pg:['他在村子裡認識的人，都記在這裡。', '跟誰比較熟、關係好不好，看得到。', '選單裡多了「人際」，想看再點。'] },
  { r:4, m:4,  k:['office'], c:() => !S.build && Object.keys(OFFICE).some(k => officeMax(k) > 0 && !(S.office || {})[k] && S.gold >= officeCost(k, 0)), t:'事務所', d:'蓋房間，讓事務所變強', p:'錢夠了就能蓋。' },
  { id:10, r:4, m:3 /* §K0（方絢 12/22）：上課在經紀人那頁裡，經紀人沒開之前不跳；有開教學的，經紀人那張卡順便講、一起開；經紀人一開始就開著的（選不用教）第 4 個月跳這張 */, k:['cls'], ic:'黑板', t:'上課', d:'你自己去上課變強', p:'「上課」在這頁上面的分頁。', pg:['你自己也能去上課，變得更會談案子。', '「上課」在「經紀人」頁上面的分頁。'] },
  { r:5, m:10, k:['book'], c:() => !!S.hidOpen /* 第一次聽到傳聞就開（hidden.js hidOpenBook） */, t:'案件簿', d:'聽到的傳聞、碰到的線索', p:'傳聞和線索都記在這裡。', pg:['在村子裡聽到的傳聞，會記在案件簿。', '線索湊齊了，就能去查。', '選單裡多了「案件簿」，想看再點。'] },
  { id:11, r:5, m:10, k:['rv'], t:'對手動向', d:'別家事務所在做什麼', p:'「對手」分頁看得到別家在做什麼。', pg:['別家事務所也在帶勇者。', '他們最近在做什麼，看「名聲」頁的「對手」分頁。'] },
  { r:6, m:12, k:['mem'], t:'回憶', d:'他的相簿和回憶', p:'我們一起的回憶都收在這裡。', pg:['你們一起的回憶，會收成相簿。', '選單裡多了「回憶」，想看再點。'] },
  // v22.70（開發者 12/19 選「新手期間教到才出現」）：新手教學期間選單一開始只有「委託」，下面這幾顆教到、用到才開：排程＝教排休假那天（他第一次有點累）；其他的教學結束後一週開一樣（c：不在新手教學就算條件到了）。選「不用教」、舊存檔一開始全開（featMig）
  { id:12, m:99, k:['sch'],   c:() => !(typeof t1On === 'function' && t1On()) || !!(S.tut && S.tut.tired), t:'排程', d:'排他接下來每週做什麼', p:'接下來每一週要做什麼，都排在這裡。', pg:['他接下來每週要做什麼，都排在「排程」。', '一格是一週，排好的委託在這裡看得到。', '他累了，也可以在這裡幫他排一週休假。'] },   /* §K0-1-1 v23.07：翻頁卡三頁 */
  { id:13, m:99, k:['hero'],  c:() => !(typeof t1On === 'function' && t1On()), t:'狀態', d:'他現在的血、體力、心情', p:'我現在好不好，看這裡就知道。', pg:['他現在的血、體力、心情，都在「狀態」。', '累了、不開心了，這裡先看得出來。', '選單裡多了「狀態」，想看再點。'] },
  { id:14, m:99, k:['equip'], c:() => !(typeof t1On === 'function' && t1On()), t:'裝備', d:'他身上穿戴的東西', p:'我身上穿的、拿的都在這裡。', pg:['他身上穿的、拿的，都在「裝備」。', '每一格點進去，看得到這件有多強。', '選單裡多了「裝備」，想看再點。'] },
  { id:15, m:99, k:['shop'],  c:() => !(typeof t1On === 'function' && t1On()), t:'商店', d:'幫他買藥水和東西', p:'藥水不夠，可以在這裡幫我買。', pg:['藥水、素材不夠時，可以在「商店」買。', '選單裡多了「商店」，想看再點。'] },
  { id:16, m:99, k:['care'],  c:() => !(typeof t1On === 'function' && t1On()), t:'照顧', d:'他累了、受傷了，在這裡照顧他', p:'我累了、受傷了，可以在這裡照顧我。', pg:['他累了、受傷了，可以在「照顧」幫他。', '選單裡多了「照顧」，想看再點。'] },
  { id:17, m:99, k:['me'],    c:() => !(typeof t1On === 'function' && t1On()), t:'經紀人', d:'你自己的資料', p:'這是你自己的資料，說話的口氣也在這裡改。', pg:['這是你自己的資料。', '說話的口氣，也在這裡改。', '你也能去上課，變得更會談案子。', '選單裡多了「經紀人」，想看再點。'] } ];
FEAT.push({ id:19, m:99, k:['comp'], ic:'盾牌', c:() => !(typeof t1On === 'function' && t1On()), t:'出發前多兩樣', d:'建議戰力、帶誰一起去', p:'', pg:['接委託的「出發前」，多了「建議戰力」。', '跟他現在的戰力比一比，就知道打不打得贏。', '打不贏的，按「找人一起去」，可以花錢請人幫忙。'] });   // v22.70（12/19 選「教學期間收成一頁」）：出發前的建議戰力、帶誰一起去，教學結束後一週開一樣（翻頁卡）
FEAT.push({ id:20, m:99, k:['smx', 'mreq'], ic:'素材堆', c:() => !(typeof t1On === 'function' && t1On()) && featOn('craft'), t:'素材還能怎麼用', d:'加工、加好料、交給公會', p:'', pg:['「加工」可以把素材做成更好的材料。', '打造時打開「加好料」，比較容易做出好東西。', '公會也收素材，在「委託」頁最下面按「交出」就有錢拿。'] });   // §K0（方絢 12/22）：原本兩張（鐵匠還能做更多、交出素材）合成一張；「強化」拆出去第 7 個月才開（FEAT id 24）；捐錢不另外講，那一列有問號
//   v22.70（12/19 選「教學期間只留要做的那件」）：打造頁的加工、捐錢、加好料，教學結束後一週開一樣（翻頁卡）
FEAT.push({ id:21, m:99, k:['tlk'], ic:'聊天心', c:() => !(typeof t1On === 'function' && t1On()), t:'互動還有很多', d:'傳訊息、約出去，還有更多種', p:'', pg:['點他按「互動」，日常那頁可以傳訊息給他。', '稱讚、鼓勵、提醒小心……每一種他聽了感覺不一樣。', '交情那頁可以約他喝一杯、送禮物、一起散步。', '跟他越熟，能約的事越多，也會聽到他的心裡話。'] });   // v22.70（12/19 選「教學期間只留要按的」）：互動選單的其他按鈕，教學結束後一週開一樣（翻頁卡）
FEAT.push({ id:22, m:99, k:['bzx'], c:() => !(typeof t1On === 'function' && t1On()) && featOn('biz'), t:'業務還能做更多', d:'應酬、帶禮、村民', p:'', pg:['業務除了「談案子」，還能「應酬」：不帶案子回來，交情漲最多。', '「免費幫忙」不用錢，交情變好、惡名變少。', '多帶一份禮，交情多漲一點。也可以選怎麼去。', '村民那邊也能去談，越熟帶回來的案子越多。', '談回來的案子，可以跟客戶多要一點好處，有四種能挑。'] });   // v22.70（12/19 選「兩段都只留要按的」）：業務的應酬、免費幫忙、帶禮、怎麼去、村民，還有多要好處的其他三樣，教學結束後一週開一樣（翻頁卡）
FEAT.push({ id:23, m:99, k:['otx'], ic:'夜晚', c:() => !(typeof tNew === 'function' && tNew()) && featOn('sch'), t:'可以叫他加班', d:'委託打不完，留在野外做', p:'', pg:['排程頁多了「加班」開關。', '開著時，委託打不完他會留在野外，做到半夜。', '體力不夠他會喝體力藥水，喝多了會傷身。'] });   // §夜-3 v23.07（方絢 12/21「用一個按鈕設定是否開啟加班」）：新手前兩個月不出現，之後一週開一樣（翻頁卡）
FEAT.push({ id:25, m:99, k:['why'], ic:'心情', c:() => !(typeof tNew === 'function' && tNew()) && featOn('tlk'), t:'他的心情為什麼這樣', d:'狀態裡多了一行原因', p:'', pg:['「狀態」裡，他的心情下面多了一行，寫是什麼原因。', '有「›」的，點下去就帶你去能幫他的地方。'] });   // §B5-3-1（方絢 12/22「可以」）：新手前兩個月不出現，排在「互動還有很多」後面，一週開一樣（翻頁卡）
// §E3-2（方絢 12/22「其他可以」）：「強化」第 7 個月才開，他傍晚說「老葛說，可以幫我把武器打亮！」才跳卡（grass5.js g5Up）；那個月一直碰不到他，第 10 個月照一般新功能卡開
FEAT.push({ id:24, m:9, k:['up'], ic:'強化劍', t:'強化', d:'讓身上的裝備更強', p:'', pg:['「強化」讓他身上的裝備更強。', '只要花錢，一定成功。', '在選單的「打造」裡，按「強化」。'] });
const FEAT_V3 = [12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25];   // 25＝心情原因（合成一版 12/22：原本跟強化同號 24）
const fid = f => f.id || f.r;
const FEAT_GO = { cls:'me', rv:'fame', mreq:'q', comp:'q', smx:'craft', tlk:'hero', bzx:'biz', otx:'sch', why:'hero', up:'craft' };   // 上課、對手是別頁裡的分頁：帶去按那一頁
// 舊存檔：原本一列開三樣，已經開過的那幾樣照舊開著（v22.65 拆開）
function featMig(){ if (!S) return; if (!S.featV3) { S.featV3 = 1; if (!(S.tut && S.tut.on && S.tut.m1 && S.day < 1)) { const o = S.featOpen = S.featOpen || []; FEAT_V3.forEach(x => { if (!o.includes(x)) o.push(x); }); } }   // v22.70：不是新手教學中的（舊存檔、選不用教的）這幾顆直接開
  if (!S.featV307) { S.featV307 = 1; if (!(S.tut && S.tut.on && S.tut.m1 && S.day < 2)) { const o = S.featOpen = S.featOpen || []; if (!o.includes(23)) o.push(23); } }   // §夜-3 v23.07：不在新手前兩個月的（舊存檔、選不用教的）加班開關直接開
  if (!S.featV25) { S.featV25 = 1; if (!(S.tut && S.tut.on && S.tut.m1 && S.day < 2)) { const o = S.featOpen = S.featOpen || []; if (!o.includes(25)) o.push(25); } }   // §B5-3-1：舊存檔、選「不用，我很熟了」的，心情原因直接有，不跳卡
  if (!S.featV5g) { S.featV5g = 1; const o = S.featOpen = S.featOpen || []; if (o.includes(20) && !o.includes(24)) o.push(24); }   // §E3-2：舊存檔「鐵匠還能做更多」開過的，強化照舊開著
  if (!S.featV84) { S.featV84 = 1; const o = S.featOpen = S.featOpen || []; if (S.hidOpen && !o.includes(5)) o.push(5); }   // v22.84（檢查員 G）：舊存檔已經聽過傳聞的，案件簿直接算開了（不再跳一次新功能卡）
  if (S.featV === 2) return; const o = S.featOpen = S.featOpen || []; if (S.hidOpen && !o.includes(5)) o.push(5); [[1, [8, 9]], [4, [10]], [5, [11]]].forEach(([a, b]) => { if (o.includes(a)) b.forEach(x => { if (!o.includes(x)) o.push(x); }); }); S.featV = 2; }
const featRow = k => FEAT.find(f => f.k.includes(k));
function featOn(k){ if (k === 'mail') return mlOn(); /* §K2-12 */ if (!S || !S.featNew) return true; featMig(); if (k === 'gens') return false; /* v22.84（Duet 五局第 3 局：案件簿沒有新功能卡就出現）：案件簿也等新功能卡跳了才開 */ if (k === 'cara') { if (S.mt && S.mt.caravan) S.caraSeen = 1; return !!S.caraSeen; } if (k === 'up' && (S.gen || 1) > 1) return true; /* 第二代起強化一律開著 */ if (k === 'mreq' && (S.featOpen || []).includes(18)) return true; /* 舊存檔：交出素材單獨開過 */ const f = featRow(k); if (!f) return true; return (S.featOpen || []).includes(fid(f)) || k === 'biz' && (S.featOpen || []).includes(3); }   // v20.61：book 聽到第一則傳聞就開（原本要第 48 個月）
// v21.28（試跑回報 115）：「新功能」卡片等問題答完、大事演完才跳（原本會蓋住正在問的問題，按鈕點不到）
function popWhenFree(fn){ const t = setInterval(() => { if (!S || S.q || (typeof GWIN !== 'undefined' && !!GWIN) /* §D1-5-開路：打贏守門的畫面演完才跳 */ || (typeof hidOpening === 'function' && (hidOpening() || hidPageOn())) /* §I7-13：隱藏事件開場、整頁演完才跳 */ || document.getElementById('opCv') /* §K總-11 開場還沒點掉 */ || (typeof AW_ON !== 'undefined' && (AW_ON || S.awM)) || typeof AUC_GAP !== 'undefined' && performance.now() - AUC_GAP < 400 /* §名-3 §E4：頒獎、拍賣換下一頁的空檔不插進來 */ || (typeof CBS !== 'undefined' && CBS) || (typeof ROADV !== 'undefined' && ROADV) /* §A2-5：王都的演出、趕路演完才跳 */ || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on')) return; clearInterval(t); try { fn(); } catch (e) { console.error(e); } }, 800); }
// 比上面多等兩樣：村子裡正在演一段、正在打守門（帶回來的案子、打怪掉的裝備）
function popCalm(fn){ const f = () => (typeof LFE !== 'undefined' && LFE) || gateFight() ? popWhenFree(f) : fn(); popWhenFree(f); }
// §K0
// §K0-1-1 v23.04（方絢 12/21，Duet v23.03：委託完成那一刻被新功能卡蓋住、同一刻跳好幾樣）：剛跳過一樣東西（委託完成橫幅、錢飄字、新功能卡、他問你的話）的 6 秒內，下一樣先等
let POP_AT = 0; const popMark = () => { POP_AT = performance.now(); }, gateFight = () => { const h = H(); return !!(h && h.target && h.target.gate); }, popBusy = () => (typeof GWIN !== 'undefined' && !!GWIN) /* §D1-5-開路：打贏守門的畫面演的時候什麼都先等 */ || turnBusy() /* §F4-序 */ || gateFight() /* 正在打守門：卡片、問題等打完 */ || hsHold() /* §I5-2 趕路畫面演的時候什麼都先等 */ || performance.now() - POP_AT < 6000 || (typeof RES !== 'undefined' && !!RES && performance.now() - RES.t < 4200) || (typeof FXM !== 'undefined' && (FXM.rg > 0 || !!FXM.roll));
let OTX_ON = 0;   // 加班介紹卡開著（不存檔：重新整理後沒看完會再跳）
function featTick(){ if (!S || !S.featNew || offline || S.q || (typeof LFE !== 'undefined' && LFE) /* 村子裡正在演一段：演完再跳 */ || popBusy() || typeof zgHold === 'function' && zgHold() /* §K0-3：打贏守門那天、森林和荒地的卡排前面 */ || (typeof uiBusy === 'function' && uiBusy()) /* v23.07：開著選單、待辦、紀錄時先等，關掉隔 6 秒（原本會把選單關掉） */ || performance.now() < 6000 || OFFP /* 還沒補算完離線 */ || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return;   /* v21.67：有小卡開著就等，一張看完再跳下一張（原本會蓋掉月結卡）；剛打開先等離線補算 */
  { const hr = hourOf(); if (hr < 7 || hr >= 21) return; if (wkOf() === 0 && hr < 10) return; }   /* v22.88（Duet 薪酬試玩：月結卡一關就跳新功能卡）：月初早上留給月結卡，10 點後才跳 */   // v22.66（12/18 決定 11）：新功能卡等天亮才跳（不在半夜帶你出門談案子）
  if (H() && H().hw || carryOn() || bagFxOn()) return;   // §E1-2-1：受傷走回來、被擡回來的路上，哪一張新功能卡都先等，到診所再說
  if (S.day >= 2 && (!S.featQ /* 舊存檔先補開 */ || S.featHd === dk() /* 剛補開、剛離線回來：這週不跳，週末直接開 */)) return;   // §K0-1-3
  featMig(); S.featOpen = S.featOpen || []; if (S.featOpen.includes(3) && !S.featOpen.includes(7)) S.featOpen.push(7);   /* 舊存檔：交際已經跟人際一起開過，不再跳一次 */
  // v22.65（開發者 12/17「一次只開一個東西」）：前一樣還在帶你按、教學框或他那一句還在、「接下來會碰到的事」還沒跳，都先等；新手第一個月跟其他教學排同一條隊（隔一段才來下一樣），之後一週最多開一樣
  const m1 = typeof t1On === 'function' && t1On(), m2 = typeof t2On === 'function' && t2On(), T = S.tut || {};
  if ((m1 || m2) && S.bq) return;   // v22.70：新手第一個月他頭上有泡泡在等你時，新功能卡先不跳（一次一樣）
  if (!T.on) T.fk = null;   // 教學關掉了：不再帶你按，也不等教學（檢查員 2、D）
  if (T.on && (T.fk || T.line || (typeof tutCur !== 'undefined' && tutCur && !(typeof tutCur.n === 'number' && tutCur.n >= 4 && tutCur.n <= 5 && !m1)) || (T.m1 && !T.wh && S.day >= 2 && S.day <= 3))) return;   /* v22.70：「接下來會碰到的事」移到第 3 個月初 */   /* 第 2 個月起，出門談案子那步一直掛著也不擋（檢查員 C） */
  const bzF = featRow('biz'), bizDue = m1 && wkOf() >= 3 && bzF && !S.featOpen.includes(fid(bzF)) && bzF.c && bzF.c() && !((T.gapAt || 0) >= dk() * DAY_SEC);   /* v22.71（AI 試跑 v22.70 第 4 條）：今天早上已經出過一樣（他講藥水那句等），業務卡照樣隔 2 小時，不搶在後面一起跳 */   // 第 4 週業務還沒開：不等前一樣隔 2 小時，一早就開
  const hh = H(), hurt = !m1 && !m2 && !!hh && ((hh.hp || 0) < .6 || hh.bedDays > 0 || hh.act === 'bed' || potTot(hh) <= 2), urg = hurt && ['shop', 'care'].map(featRow).find(f => f && !S.featOpen.includes(fid(f)) && (!f.c || f.c()));   /* §K0 v22.84（Duet 五局第 4 局：教學關掉，他受傷兩次，商店、照顧整個月排不到）：教學關掉時他受傷或藥水剩 2 瓶以下，商店、照顧插隊先開，不等一天一樣 */
  if (urg && S.featUrg !== dk() && S.featWk !== dk() /* v23.09（第一階段重跑：名聲 10:00、照顧 10:30）：排第一個，可是這週開過別的就等下週 */) { S.featUrg = dk(); S.featWk = dk(); featCard(urg); return; }
  if (!m1 && !m2 && typeof mlDue === 'function' && mlDue()) return;   // §K2-12：這週輪到信箱那張卡
  if (!m1 && !m2 && g5ArmWk()) return;   // 第 5 個月第 3 週留給比腕力（§中，grass5.js g5ArmDue：這週跳過新功能卡就不演）
  // §夜-3 v23.07（方絢 12/21 決定 3 選甲）：選「不用」的人加班開關一開始就開著、沒看過卡 → 第 3 個月起第一次碰到一週做不完的委託，跳一次加班翻頁卡（只介紹，不算新開）
  if (!m1 && !m2 && !T.m1 && S.featWk !== dk() && S.day >= 2 && (S.gen || 1) === 1 && !S.otxCard && featOn('otx') && !(OTX_ON && document.querySelector('#mission.on'))) { const hh2 = H(), o = hh2 && hh2.act === 'mission' && hh2.mission, f = featRow('otx');
    if (o && f && ((o.estW || 0) > 1 || (o.d0 != null && dk() > o.d0))) { OTX_ON = 1; S.featWk = dk(); popMark(); flipCard(IC(f.ic, 5), f.t, f.pg, () => { S.otxCard = 1; OTX_ON = 0; if (typeof save === 'function') save(); }); return; } }
  // §K0-1-1 v23.09：第 3 個月起先補前兩個月沒開到的，再開商店 → 狀態 → 裝備 → 名聲 → 照顧，之後才輪到其他的；半路關掉教學的，商店也先開（他已經要自己買藥水）
  if (!m1 && !m2) { if (S.featWk === dk()) return; const f = featNext(S.day); if (f) { S.featWk = dk(); featCard(f); } return; }   // 下一樣輪到誰：featNext（週末沒開到的也用它，featq.js）
  if (typeof t1Free === 'function' && !t1Free() && !bizDue) return;
  // §K0-1-1 v23.09（方絢 12/22「可以，事務所先」）：前兩個月一天最多開一樣；第 2 個月不再加小卡（狀態、裝備、商店挪到第 3 個月）
  if (S.featDay === dk()) return;   // v22.73（AI 試跑 v22.72 第 2 條，開發者 12/19「修」）：新手第一個月一天最多開一樣（第 4 週業務先開）
  if (m2) { const L = ['ware', 'craft', 'biz'].map(featRow).find(f => f && !S.featOpen.includes(fid(f)) && (!f.c || f.c()));   // 第一個月沒輪到的（倉庫、打造、業務），第 2 個月先開
    if (L) { S.featWk = dk(); featCard(L); return; } const f = t2Feat(); if (f) { S.featWk = dk(); featCard(f); } return; }
  const FL = wkOf() >= 3 ? [...FEAT].sort((a, b) => (b.k[0] === 'biz') - (a.k[0] === 'biz')) : FEAT;   // v22.67（開發者 12/18「1要改」）：新手第一個月第 4 週業務先開，一早（07:00）就教出門談案子，12 小時後回來還趕得上約吃飯
  const f1 = FL.find(f => ['ware', 'craft', 'biz'].includes(f.k[0]) /* v22.70：人際、排程移到第 2 個月 */ && !S.featOpen.includes(fid(f)) && featRdy(f, S.day)); if (f1) { S.featWk = dk(); featCard(f1); } }
// 條件到了沒（D＝第幾個月，從 0 算）
const featRdy = (f, D) => rankOf() >= (f.rk || f.r) || D >= f.m || !!(f.c && f.c());
// 第 3 個月起先開的那幾樣：有教學的照 T2_ORD；半路關掉教學的排程、商店先；選不用教的商店先
const featSf = () => { const T = S.tut || {}; return T.m1 && T.on ? T2_ORD : T.m1 ? ['sch', 'shop'] : ['shop']; };
// 這一樣第 D 個月能不能開
function featCan(f, D){ const k = f.k[0]; if ((S.featOpen || []).includes(fid(f))) return false;
  if (D >= 2 && (S.gen || 1) === 1 && featSf().includes(k) && !['ware', 'craft', 'biz'].includes(k)) return true;
  if (k === 'up' && (S.gen || 1) > 1 /* 第二代起強化本來就開著，不跳卡 */ || k === 'cls' && !featOn('me') || k === 'rv' && !zgAll() /* §K0-3：對手動向排在森林開了以後，一個月開一樣（zoneguide.js） */) return false;
  return featRdy(f, D); }
// 第 3 個月起，下一樣輪到誰：§K0-1-1 v23.09 先補前兩個月沒開到的，再開商店 → 狀態 → 裝備 → 名聲 → 照顧，之後才輪到其他的；教學收起來的小東西照 T2_SMALL 的順序
function featNext(D){ const sf = (S.gen || 1) === 1 ? featSf().map(featRow).find(f => f && featCan(f, D)) : null; if (sf) return sf;
  return FEAT.filter(f => !T2_SMALL.includes(f.k[0])).concat(T2_SMALL.map(featRow).filter(Boolean)).find(f => featCan(f, D)) || null; }
// v22.70（開發者 12/18「第 2 個月：第 1 週錢 → 第 2 週排休假 → 第 3 週人際 → 第 4 週事務所」、12/19 選 5-1「第 2 個月就開始，穿插著開」、7-1「照第一個月」）：
// 新手第 2 個月每週開那週的一樣（錢等第一張月結卡看過）；第 3 個月起剩下的照一週一樣
const T2_SMALL = ['shop', 'hero', 'equip', 'care', 'tlk', 'why', 'comp', 'smx', 'bzx', 'me'];
// §K0-1-1 v23.07（方絢 12/21「排程固定改 2 月 1 週開，累的部分才是有說的時候才跳出教學」；Duet v23.06 第 1 局：整個 2 月沒說累，排程到 3 月還鎖著）：
// v23.09（方絢 12/22「可以，事務所先」；事件順序表：試玩紀錄/試跑_合成版v2309_1222/事件順序表_第2個月一天開一個新功能.md）：
//   第 2 個月一天只開一樣：錢 → 排程 → 人際 → 事務所；第 3 個月：商店 → 狀態 → 裝備 → 名聲 → 照顧，再來是案件簿、加班、互動那些，一週一樣。排休假等他真的說「有點累」才教（tut1.js 第 7 步）
const T2_BIGW = [['fin'], ['sch'], ['ppl'], ['office']], T2_ORD = ['ware', 'craft', 'biz', ...T2_BIGW.flat(), 'shop', 'hero', 'equip', 'fame', 'care'];
function t2Feat(){ const w = wkOf(), T = S.tut, op = f => S.featOpen.includes(fid(f));
  for (let i = 0; i <= Math.min(3, w); i++) for (const k of T2_BIGW[i]) { const f = featRow(k); if (!f || op(f)) continue;
    if (k === 'fin' && (w === 0 && T.mcSeen !== S.day && S.mcData && S.mcData.m === S.day - 1 || S.mcPend != null)) return null;   /* 檢查員 10：月結卡還等著補跳，錢卡不搶先 */   // 錢：月結卡先跳（排程排在錢後面，也一起等）
    return f; }
  return null; }
// 新功能卡：一張一樣，大圖示＋名字＋一句話（草圖 新手第一個月/草圖_開新東西_引導自己去按.png）；有開教學的按「去看看」，箭頭帶你從選單按進去（tut1.js t1FS）
// 新手第一個月的打造、業務，後面接著就是教你按的那一步，這裡只按「好」
const STEP_PG = { biz:['你也可以自己出門，去公會談案子。', '談回來的案子，要不要接由你決定。', '我帶你去，照黃框按就好。'], craft:['素材夠了，可以請鐵匠打一件裝備。', '缺的木材、皮革，打造時會順便買。', '我帶你去，照黃框按就好。'] };
function featCard(f){ popMark(); S.featDay = dk(); S.featAsk = fid(f); const k = f.k[0], go = FEAT_GO[k] || k, m1 = typeof t1On === 'function' && t1On(), T = S.tut, step = m1 && (k === 'craft' || k === 'biz'),   /* §K0-1-1 v23.07：排程改成一般翻頁卡，不接著帶你按（排休假等他說累才教） */ lead = !!(T && T.on && !step && MB[go]);
  if (sheetT) closeSheet();   // v22.66（12/18 決定 12）：先把開著的頁面收起來，不讓兩層疊在一起
  // 檢查員 12/17：卡真的關掉才記「開了」（還沒看就重新整理，下次會再跳）；只有「去看看」一顆按鈕，其他的只留右上 ✕（檢查表：按鈕不跟 ✕ 做一樣的事）；按 ✕ 就不帶你去按
  // v22.70（開發者 12/19「比較小的事件，就畫面暫停，然後跳出一張卡，讓玩家可以翻篇……不用一定要玩家自己手動按來教學」）：小的新功能（有 pg 的）改成翻頁卡：時間停住，一頁一句，按「下一頁」翻、最後一頁「知道了」，不帶你去按；大的（打造、業務、排程、事務所）照舊教你親手按
  // v22.75（AI 試跑 v22.73「業務卡只有 ✕，沒寫要怎麼做」，開發者 12/19「修」）：新手教你親手按的（業務、打造、排程）也改成翻頁卡，最後一頁說「我帶你去」，按「知道了」接著黃框帶你按
  if (step && STEP_PG[k]) { flipCard(IC(MB[k] ? MB[k].ic : MB[go].ic, 5), f.t, STEP_PG[k], () => { const id = fid(f); if (!S.featOpen.includes(id)) S.featOpen.push(id); ev('good', '新功能', `選單開了新功能：${f.t}`); if (typeof tutDraw === 'function') tutDraw(); if (typeof save === 'function') save(); }); return; }
  if (f.pg && !step) { flipCard(IC(f.ic ? f.ic : MB[k] ? MB[k].ic : MB[go].ic, 5), f.t, f.pg, () => { const id = fid(f); if (!S.featOpen.includes(id)) S.featOpen.push(id); if (k === 'otx') S.otxCard = 1; if (k === 'me' && !S.featOpen.includes(10)) S.featOpen.push(10); /* 上課跟經紀人一起開 */ ev('good', '新功能', `${MB[k] ? '選單開了新功能' : '新功能'}：${f.t}`); if (typeof t1Gap === 'function') t1Gap(); /* v23.06（第一階段檢查第 7 條）：第 2 個月翻頁卡關掉也隔 2 小時（t1Gap 只在新手期有作用） */ if (typeof tutDraw === 'function') tutDraw(); if (typeof save === 'function') save(); }); return; }
  openPop(`<div style="text-align:center"><div style="margin:4px 0 6px">${IC(MB[k] ? MB[k].ic : MB[go].ic, 5)}</div><b class="f22">${esc(f.t)}</b><div class="f16" style="margin:8px 4px 2px">${esc(f.d)}</div></div>${lead ? '<div class="fgbt"><button class="smb" id="featOk">去看看</button></div>' : ''}`, '新功能', '說明書', true, true);
  let done = 0; const end = go1 => { if (done) return; done = 1; closeMission(); const id = fid(f); if (!S.featOpen.includes(id)) S.featOpen.push(id); ev('good', '新功能', `選單開了新功能：${f.t}`);
    if (go1) { T.fk = { k, st:0 }; if (sheetT) closeSheet(); } else if (!step && typeof t1Gap === 'function') t1Gap(); if (typeof tutDraw === 'function') tutDraw(); if (typeof save === 'function') save(); };
  $('popX').onclick = () => end(0); const b = $('featOk'); if (b) b.onclick = () => end(1); $('mission').onclick = e => { if (e.target.id === 'mission') end(0); }; }
setInterval(() => { try { featTick(); } catch (e) {} }, 2000);
// v22.70 翻頁卡：上面大圖示＋名字，中間一頁一句，下面圓點看第幾頁；「‹」回上一頁、「下一頁 ›」、最後一頁「知道了」。開著的時候時間停住（main.js uiHold 看 .flipc）。按 ✕、點外面也算看完
function flipCard(ic, title, pages, onEnd, go){ let i = 0, done = 0;   // go：最後一頁的按鈕寫「去看看」，按了帶過去（§K4-店）；按 ✕ 不帶
  const end = () => { if (done) return; done = 1; closeMission(); onEnd && onEnd(); };
  const draw = () => { const last = i >= pages.length - 1, b = $('mBox').querySelector('.flipc'); if (!b) return;
    b.innerHTML = `<div class="flipi">${ic}</div><b class="f22">${esc(title)}</b><div class="f16 flipt">${esc(pages[i])}</div>
      <div class="flipd">${pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="fgbt">${i > 0 ? '<button class="smb fgg" data-fp="-1">‹</button>' : ''}<button class="smb" data-fp="1">${last ? go ? '去看看' : '知道了' : '下一頁 ›'}</button></div>`;
    b.querySelectorAll('[data-fp]').forEach(x => x.onclick = () => { const d = +x.dataset.fp; if (d > 0 && last) { const g = !done && go; end(); if (g) g(); return; } i = Math.max(0, Math.min(pages.length - 1, i + d)); draw(); }); };
  openPop('<div class="flipc"></div>', '新功能', '說明書', true, true); draw();
  $('popX').onclick = end; $('mission').onclick = e => { if (e.target.id === 'mission') end(); }; }
function newsPop(){ const nw = (S.news || []).slice().reverse();   // v21.09：村子近況改從鈴鐺看
  const nic = t => /病好|康復|出院/.test(t) ? '打勾' : /病|受傷|過世|離世|倒下/.test(t) ? '生病' : /交往|結婚|告白|喜歡/.test(t) ? '戀人' : /金獅|銀月|對手|阿雷|阿凱|阿亞|小蒂/.test(t) ? '對手' : /大賞|武鬥|冠軍|獎/.test(t) ? '代表作' : /退休|出生|長大/.test(t) ? '心情' : '近況';
  openPop(nw.length ? `<div class="nwl pop" style="max-height:55vh;overflow:auto">${nw.map(x => `<div>${IC(nic(x.t), 2)}<span class="f16">${esc(x.t)}</span><small class="mu">${S.day - x.d <= 0 ? '這個月' : (S.day - x.d) + ' 月前'}</small></div>`).join('')}</div>` : '<div class="f14 mu">最近很平靜</div>', '村子近況', '近況'); }
const qTop = () => { QPZ = 0; PG.qlist = 0; };   // 從選單、鈴鐺打開委託頁：回公會板第一頁，不停在上次看的據點板或第 2 頁
function mbOpen(k){ if (MB[k].fn) return MB[k].fn(); if (k === 'q') qTop(); if (k === 'ware' && chestOpenN()) { openSheet('gear', 'chest'); return; }   /* v22.83：有能開的寶箱，倉庫直接打開寶箱那頁（紅點指的就是它） */ if (k === 'shop' && cvNew()) { openSheet('hero', 'caravan'); return; }   /* 商店的「新」指的是商隊 */ const [t, s] = MB[k].tabs[0]; openSheet(t, s); }
// v17.59：新版分頁（大圖示＋一行小字）；第二格回傳 true＝整顆變灰不能按
const PTAB = { gear:{ mat:['素材'], pot:['照顧'], chest:['寶物'], smith:['鐵匠'], proc:['布衣'], shop:['金幣'], gear:['戰力'], care:['照顧'], caravan:['商隊', () => !(S.mt && S.mt.caravan)] } };
const sub = {};
const SS = k => (sub[sheetT] || SUBS[sheetT][0][0]) === k;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { const t = b.dataset.t; if (sheetT) closeSheet(); else openSheet(t); });   // v20.23：只剩「選單」一顆；有東西開著就關掉
// v22.14（開發者 12/15「排版是好的，但字體整個太大了」→ 選「選單裡每一頁都縮」，草圖 選單排版/草圖_委託頁字縮小.png）：選單打開的每一頁，字照原本大小縮成約八成，格子和位置不動；選單那一面、上面的標題、相關那排、分頁不縮
const FZK = .82;
function fzRatio(){ const t = document.createElement('i'); t.style.cssText = 'font-size:100px !important;position:absolute;visibility:hidden;pointer-events:none'; $('sheet').appendChild(t); const r = parseFloat(getComputedStyle(t).fontSize) / 100 || 1; t.remove(); return r; }   // 畫面有縮放時，量到的字大小要除回去
function fzShrink(roots){ if (sheetT === 'menu' || !roots.length) return; const r = fzRatio(), els = [];
  roots.forEach(n => { if (!n.isConnected) return; [n, ...n.querySelectorAll('*')].forEach(e => { if (!e.dataset.fz && !els.includes(e) && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) els.push(e); }); });
  const fs = els.map(e => parseFloat(getComputedStyle(e).fontSize) / r);   // 先全部量完再改，裡外層才不會縮兩次
  els.forEach((e, i) => { e.dataset.fz = 1; if (fs[i] > 0) e.style.setProperty('font-size', fzSnap(fs[i]) + 'px', 'important'); }); }
// v22.25（開發者 12/16「有大有小，細體字看的眼睛會不舒服」選乙）：選單裡不再照八成縮（會縮出 10、10.3、11.5 一堆大小），改成收到固定幾種：說明小字 12、內文和按鈕 14、名字小標 15、大一點的 16 以上
const fzSnap = s => s < 13 ? 12 : s < 15 ? 14 : s < 17 ? 15 : s < 19 ? 16 : Math.max(16, Math.round(s * FZK));
new MutationObserver(ms => { const rs = []; ms.forEach(m => m.addedNodes.forEach(n => { const e = n.nodeType === 1 ? n : n.nodeType === 3 ? n.parentElement : null; if (e && !rs.includes(e)) rs.push(e); })); fzShrink(rs); }).observe($('shB'), { childList:true, subtree:true });
$('shB').addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (b && !b.disabled) mbOpen(b.dataset.mb); });
$('shX').onclick = closeSheet;
$('shHelp').onclick = e => { e.stopPropagation(); const h = H(); popAt($('shHelp'), `<b class="f16">怎麼玩</b><div class="f14" style="line-height:1.6">你是勇者的經紀人，不能直接操控${pron(h)}。設定方針、接委託、花錢、說話來影響${pron(h)}。${pron(h)}會累、會煩、會受傷、會逃跑，也可能死掉。死亡或退休後，選下一代繼續。</div><b class="f16">信任與提示</b><div class="f14" style="line-height:1.6">${pron(h)}越信任你，大事件的後果提示就說得越清楚：信任 40 以上看得到大方向，70 以上看得到實際機率。信任越高，他越會在聊天、一起出去時跟你說心裡的事。</div>`); };
$('cap').onclick = () => { if (sheetT === 'hero') closeSheet(); else openSheet('hero', 'state'); };
// v21.09（開發者 12/9「提醒當中的按鈕連動也要確認」）：舊的頁名（提醒、點建築、連結會用到）對到新選單裡的頁；quest 的 take／queue 早就不畫了，點進去會空白
function sheetFix(t, sb){ if (!sb) return sb;
  if (t === 'office' && !['comp', 'news'].includes(sb) && !SUBS.office.some(x => x[0] === sb)) return { main:'money', wall:'gens', art:'fac9' }[sb] || 'fac9';
  if (t === 'quest' && ['ag', 'offer', 'due', 'take'].includes(sb)) return 'q';
  if (t === 'quest' && ['queue', 'pol', 'run'].includes(sb)) return 'sch';   // v22.14：進行中拿掉，看排程
  if (t === 'quest' && sb === 'ug') return 'biz';
  return sb; }
const sheetOk = (t, sb) => { sb = sheetFix(t, sb); const mk = sb && mbFind(t, sb); return !mk || featOn(mk); };   // §K0 v22.84（Duet 五局：按鈕帶去還沒開的功能）：這一頁開了沒
function openSheet(t, sb){ if (typeof RC_ARM !== 'undefined') RC_ARM = 0;   /* 重開選單，還沒確認的「叫回來」不算 */ if (typeof SCHP !== 'undefined') SCHP = 0; WHY_ARW = null; $('alerts').classList.remove('open'); $('bell').classList.remove('open');   /* v23.04（Duet v23.03 第 3 局：待辦小窗開著時打開選單，它還浮在右上角）：打開選單、頁面就把待辦收起來 */   /* v22.35：排程翻頁每次打開回第一頁 */ sb = sheetFix(t, sb); { const mk = sb && mbFind(t, sb); if (mk && !featOn(mk)) { toast('這個還沒開放：事務所升級或玩久一點就會開'); return; } }   // v20.45：點建築也擋住還沒開的功能
  navPush(t, sb);   // v22.11（開發者 12/15 快速跳轉草圖「可以」）：從別頁跳過來，記住剛剛那頁，左上變「◀ 剛剛那頁」
  if (typeof closeHMenu === 'function') closeHMenu(); sheetT = t; if (sb) sub[t] = sb; if (t === 'quest') $('dQuest').classList.remove('on'); if (t === 'office' && sub.office === 'fame') $('dOffice').classList.remove('on'); document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); mbK = t === 'menu' ? null : mbFind(t, sub[t] || (SUBS[t] ? SUBS[t][0][0] : '')); if ($('bMenuT')) $('bMenuT').textContent = '關閉'; $('app').classList.add('shOn'); /* v21.01（開發者 12/8 一頁放完 ① 甲）：選單開著時訊息列縮成一行 */ document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', true)); renderSheet(); dockVars(); $('sheet').style.bottom = 'var(--navb)'; sheetMax(); $('sheet').classList.add('on'); }
// v19.89（開發者 12/6「打開會不見底端功能列」）：功能列浮在地圖上（z 9），面板（z 20）原本固定離底 60 點，會把功能列蓋掉 → 面板底邊直接貼在功能列上緣（量畫面上的位置，放大幾倍都對）
// v20.66（開發者 12/7「選單不要遮到下面的訊息列」）：面板底邊停在訊息列上面，訊息列一直看得到
const sheetFloor = () => { const A = $('app').getBoundingClientRect(), c = document.querySelector('#app .chat'), r = c && c.getBoundingClientRect(); return r && r.height && r.top > A.top + 200 ? r.top - 6 : A.bottom; };
function sheetDock(){ try { const sh = $('sheet'), n = $('nav').getBoundingClientRect(); if (!n.height) return; sh.style.bottom = '0px'; const b0 = sh.getBoundingClientRect().bottom; sh.style.bottom = '100px'; const k = (b0 - sh.getBoundingClientRect().bottom) / 100 || 1; let ty = 0; try { ty = new DOMMatrix(getComputedStyle(sh).transform).m42 || 0; } catch (e) {} sh.style.bottom = Math.max(0, (b0 - ty * k - sheetFloor()) / k) + 'px'; return k; } catch (e) { console.error(e); } return 0; }   // v21.00：原本的算法用到沒定義的 A，每次都出錯、面板底部一直停在 100；改成量兩次直接算：bottom 0 時的底 b0、每 1px 實際移動 k，扣掉還在滑的那段 ty   // v19.90：量的時候面板可能還在往上滑（transform 往下推），要把那段扣掉，不然滑完會被推出畫面上方
// v17.65：面板高度看內容，最高長到勇者卡下面（勇者卡一直看得到）
function sheetMax(){ const k = sheetDock() || UIZ; try { if (typeof actPlace === 'function') actPlace(); const c = $('actRow').getBoundingClientRect(), n = $('nav').getBoundingClientRect(), qb = $('qbox'), qr = qb && !qb.hidden && $('app').classList.contains('asking') ? qb.getBoundingClientRect() : null, top = Math.max(c.bottom, qr && qr.height ? qr.bottom : 0); if (c.height && n.height) $('sheet').style.maxHeight = Math.max(160, (sheetFloor() - top - 8) / k) + 'px'; }   /* v22.23（新手試玩 12/16「全修」①）：他在問你話時，面板矮到問題框下面，不把問題框蓋住 */ catch (e) {}  fixH(); }   // v19.92（開發者 12/6「頁面打開不要遮擋到目前的進程，最高就到這個的下方」）：原本 ÷ UIZ，電腦視窗放大時算錯、面板長太高蓋到「勇者在做什麼」那條 → 改用 sheetDock 量出來的實際倍數；最低 160
// v17.73 有分頁的面板（人際、花錢、事務所）：換分頁時高度不變，固定撐到最高（勇者卡下面）
// v21.00（12/8 試跑：委託頁捲到底時，下面訊息列的字透到面板底部）：面板打開後，訊息列多了幾句、或冒出回答按鈕而長高，
// 面板底部還停在原本的位置，訊息列的舊句子就疊進面板底部 → 訊息列高度一變，面板底部跟著重新貼到訊息列上面
try { if (typeof ResizeObserver !== 'undefined') { let rzT = 0; new ResizeObserver(() => { if (!sheetT || !$('sheet').classList.contains('on')) return; cancelAnimationFrame(rzT); rzT = requestAnimationFrame(() => { if (sheetT) sheetMax(); }); }).observe(document.querySelector('#app .chat')); } } catch (e) {}
// v22.23（新手試玩 12/16「全修」①）：問題框冒出來、收起來時，面板頂端也跟著讓開／回來（問題框的位置是畫完才排好，所以晚一點再對一次）
try { if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (!sheetT || !$('sheet').classList.contains('on')) return; requestAnimationFrame(() => { if (sheetT) sheetMax(); }); setTimeout(() => { try { if (sheetT) sheetMax(); } catch (e) {} }, 150); }).observe($('qbox')); } catch (e) {}
// v22.27（介面整理 ⑤「面板大片空白收掉」）：原本狀態、倉庫、事務所這幾個面板一打開就撐到最高，小卡只有兩三張時下面一大片空的 → 面板高度照內容
function fixH(){ const sh = $('sheet'), mx = parseFloat(sh.style.maxHeight), mn = parseFloat(sh.style.minHeight); sh.style.height = ''; if (mx && mn > mx) sh.style.minHeight = mx + 'px'; }   // 檢查員：「只長不縮」的最低高度不能超過最高高度（問題框冒出來、畫面變矮時面板要縮）
// 高度「只長不縮」（換分頁時不跳）只在同一顆選單按鈕、同一層裡算：從點進去的那張「‹ 回上一步」回到小卡清單時，面板縮回清單的高度
const shTK = () => (mbK || sheetT) + '|' + (typeof CK !== 'undefined' && typeof ckKey === 'function' && CK.step[ckKey()] ? CK.step[ckKey()] : '');
let archArm = false;
function closeSheet(){ if (typeof DS !== 'undefined') DS = null;   /* §K4-店：關掉再打開才會換成今天的貨 */ mbK = null; NAVB = []; NAVK = 0; if (typeof hfIn !== 'undefined') hfIn = null; if ($('bMenuT')) $('bMenuT').textContent = '選單'; qSel = null; $('sheet')._t = null; resetArm = false; archArm = false; sheetT = null; $('sheet').classList.remove('on'); $('app').classList.remove('shOn'); document.querySelectorAll('nav button').forEach(b => b.classList.remove('on')); }

const STAGE_C = ['#8b93a7', '#6fcf97', '#59a8ff', '#c99aff', '#f2c14e'];
function infamyView(){
  const v = Math.round(S.infamy || 0), ac = (S.accomp || []).slice().reverse();
  return `<div class="sec">惡名（地下風評：事務所對外做了多少壞事）</div><div class="card" style="border-color:#6a2a2e;background:#24181c">
    <div class="row"><b style="color:${v >= 60 ? '#ff7b7b' : v >= 30 ? '#ffb347' : '#6b4e33'};font-size:16px">${v >= 60 ? '惡名昭彰' : v >= 30 ? '小有惡名' : '有些傳聞'}</b><span>${v} / 100</span></div>
    <div class="xbar" style="margin-top:6px;background:#3a2a2e"><i style="width:${clamp(v, 2, 100)}%;background:#d0505a"></i></div>
    <div class="k" style="font-size:12px;margin-top:6px">${S.underworld ? `你和地下商會有往來，地下委託會一直送來。${S.ugSkip ? `已經連續 ${S.ugSkip} 次沒接，一直不接對方會越來越不客氣。` : '一直不接，對方會越來越不客氣。'}` : '目前和地下世界沒有往來。'}惡名會隨時間慢慢下降；60 以上，事務所的稱號會變成地下版本，70 以上可能被王國稽查。</div>
    ${ac.length ? `<details style="margin-top:6px"><summary class="k" style="font-size:12px;cursor:pointer">共犯紀錄（${ac.length}）</summary><div style="font-size:12px;margin-top:4px;line-height:1.6">${ac.map(x => `${ym(x.d)}：${esc(x.t)}`).join('<br>')}</div></details>` : ''}
    ${S.underworld ? `<button class="btn warn" data-uwq="1" style="width:100%;margin-top:8px" ${S.q ? 'disabled' : ''}>想辦法抽身</button>` : ''}</div>`;
}
function rankReq(i){
  const it = [['名聲', S.fame >= RANKS[i][0], `${fmt(S.fame)}/${fmt(RANKS[i][0])}`], ['代表作', (S.agDone || 0) >= AG_GATE[i], `${S.agDone || 0}/${AG_GATE[i]}`]];
  if (i >= 6) it.push(['魔王', !!S.bossDone, '骸骨魔王']);
  if (examLv(i)) it.push(['考核', (S.exam || 0) >= i, (S.exam || 0) >= i ? '通過' : rankOk(i) ? '開路就過' : '未考']);
  return it.map(([n, ok, d]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✓' : '✗'} ${n} ${d}</span>`).join('');
}
function timeDots(){
  const h = H(); if (!h || !h.talked) return '';
  const free = TALK.filter(t => !talkLeft(h, t.k)).length;
  return `<div class="tdots" aria-label="這個月還能做 ${free} 種互動"><span>經紀人的時間</span>${TALK.map(t => `<i class="${talkLeft(h, t.k) ? '' : 'on'}" title="${t.n}"></i>`).join('')}<b>還能做 ${free}/${TALK.length} 種</b></div>`;
}
// §K4
// §G2 v22.90 留下的（時間在走時拖抽成拉桿，整頁重畫、拉桿斷掉）：手指還按著拉桿就先不重畫，放開再畫
let CUT_DRAG = null, CUT_LATE = 0;
document.addEventListener('pointerdown', e => { if (e.target && e.target.id === 'cutR') CUT_DRAG = e.target; }, true);
['pointerup', 'touchend', 'touchcancel', 'change'].forEach(k => document.addEventListener(k, () => { if (!CUT_DRAG) return; CUT_DRAG = null; if (CUT_LATE) { CUT_LATE = 0; setTimeout(() => { if (sheetT) renderSheet(); }, 0); } }, true));
function renderSheet(){ if (CUT_DRAG && CUT_DRAG.isConnected && sheetT === CUT_DRAG.dataset.t) { CUT_LATE = 1; return; } CUT_DRAG = null; if (typeof cellTagAll === 'function') cellTagAll(); setTimeout(() => { if (typeof shopDrawCanvas === 'function') shopDrawCanvas(); }, 0);
  const h = H(), B = $('shB'), st = B.scrollTop;
  { const sh = $('sheet'); const tk = shTK(); if (sh.classList.contains('on') && sh._t === tk) sh.style.minHeight = Math.max(parseFloat(sh.style.minHeight) || 0, sh.offsetHeight) + 'px'; else sh.style.minHeight = ''; sh._t = tk; B.classList.toggle('sm', sheetT === 'gear'); fixH(); }   // v17.72：花錢頁內容縮小、人際固定高度；v17.69：同一個面板換分頁時不縮回去（高度只長不縮，免得跳動）
  // v19.24（K4-0 頁面外框）：左上有顏色的小標籤＋名字（灰字），分頁一排小字方塊
  const tag = { hero:'勇者', quest:'案子', gear:'倉庫', life:'勇者', office:'事務所', set:'設定', mail:'信箱', agent:'你' }[sheetT] || '', nm = { hero:H().name, life:H().name, office:agName() + '事務所', agent:S.agName || '' }[sheetT] || '';
  setH($('shT'), `<span class="shTag">${esc(tag)}</span><span class="shNm">${esc(nm)}</span>`); $('sheet').dataset.t = sheetT === 'life' ? 'hero' : sheetT;
  if (sheetT === 'menu' || mbK) { setH($('shT'), `${mbK ? `<button class="pb ns mbk" id="mbBack">◀&#xFE0E; ${NAVB.length ? esc(MB[NAVB[NAVB.length - 1].k].n) : '選單'}</button>` : ''}<span class="shTag">${esc(mbK ? MB[mbK].n : '選單')}</span>${mbK && nm ? `<span class="shNm">${esc(nm)}</span>` : ''}${sheetT === 'menu' ? ['mail', 'mini', 'set'].filter(featOn).map(k => { const bd = MB_BD[k] && BDG[MB_BD[k]]; return `<button class="pb ns mnic" data-mbi="${k}" aria-label="${MB[k].n}">${IC(MB[k].ic, 2)}${bd && bd[0] ? `<i class="bdg on ${bd[1] || ''}">${bd[0]}</i>` : ''}</button>`; }).join('') : ''}`);   /* v22.13（開發者 12/15「地圖跟設定可以移到選單的右邊，只留下圖示」） */
  $('shT').querySelectorAll('[data-mbi]').forEach(b => b.onclick = e => { e.stopPropagation(); mbOpen(b.dataset.mbi); }); const bk = $('mbBack'); if (bk) bk.onclick = e => { e.stopPropagation(); navBack(); }; }
  $('shHelp').hidden = sheetT !== 'set'; if (sheetT === 'set') setH($('shHelp'), IC('生平', 2));
  const subDot = { take:S.agTasks.some(o => o.until - S.day <= 2) || $('dQuest').classList.contains('on'), queue:!S.queue.length };
  const inTabs = false;   // v19.24：勇者頁的分頁也放上面一排（拿掉藍色狀態欄和大圖示分頁）
  $('shS').style.display = inTabs ? 'none' : '';
  const PT = null; $('shS').classList.toggle('ptabs', !!PT);   // v19.24：倉庫也改小字分頁 $('shS').classList.toggle('subs', !PT);
  if (PT) $('shS').innerHTML = SUBS[sheetT].map(([k, n]) => { const off = PT[k][1] && PT[k][1](); return `<button role="tab" data-s="${k}" class="pb ptab${SS(k) ? ' on' : ''}" ${off && !SS(k) ? 'disabled' : ''}>${IC(PT[k][0], 3)}<span>${n}</span></button>`; }).join('');
  else $('shS').innerHTML = inTabs ? '' : (SUBS[sheetT] || []).length > 1 ? SUBS[sheetT].map(([k, n]) => `<button role="tab" data-s="${k}" class="${SS(k) ? 'on' : ''}">${n}${sheetT === 'quest' && subDot[k] && !SS(k) ? '<i></i>' : ''}</button>`).join('') : '';
  $('shS').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sub[sheetT] = b.dataset.s; B.scrollTop = 0; renderSheet(); });
  if (sheetT === 'menu') $('shS').innerHTML = '';
  relRow();
  if (mbK) { const T = MB[mbK].tabs; $('shS').innerHTML = T.filter(x => !(x[3] && x[3]())).length > 1 ? T.map(([t, s, n, hide], i) => hide && hide() ? '' : `<button role="tab" data-mt="${i}" class="${sheetT === t && SS(s) ? 'on' : ''}">${n}${s === 'hid' && !(sheetT === 'quest' && SS('hid')) && typeof hidNew === 'function' && hidNew() ? '<i class="tnw">新</i>' : ''}${s === 'q' && t === 'quest' && (S.bizBack || []).length ? `<i class="tnw">${S.bizBack.length}</i>` : ''}${s === 'caravan' && !SS('caravan') && cvNew() ? '<i class="tnw">新</i>' : ''}${s === 'chest' && t === 'gear' && chestOpenN() ? `<i class="tnw">${chestOpenN()}</i>` : ''}</button>`).join('') : '';   // v20.23：選單按鈕自己的分支
    $('shS').querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const [t, s] = T[+b.dataset.mt]; sheetT = t; sub[t] = s; B.scrollTop = 0; renderSheet(); }); }
  let html = '';
  if (sheetT === 'hero' && false) html += heroCard(h) + `<div class="ptabs intabs">${SUBS.hero.map(([k, n]) => `<button role="tab" data-s="${k}" class="pb ptab${SS(k) ? ' on' : ''}">${IC({ state:'心情', mind:'個性', life:'生平', charm:'寶物', ppl:'人際', ledger:'人情帳', promise:'排程', gear:'戰力', album:'生平', care:'照顧', caravan:'商隊' }[k], 2)}<span>${n}</span></button>`).join('')}</div>`;
  if (SS('promise')) html += promiseView();   // v19.2：約定本（I8、K4-1f）
  if (sheetT === 'hero' && SS('state')) html += heroFileView(h);   // v19.8（K4-1b）
  if (sheetT === 'hero' && SS('state0')) {   // v17.69 狀態：心願、人生目標、看他現在的樣子
    const w = h.wish, wp = !w ? 0 : w.k === 'money' ? h.wallet / w.t : (w.k === 'zone' || w.k === 'cnt') ? w.p / w.t : w.k === 'steady' ? (S.day - Math.max(w.from || 0, S.planSet || -99)) / 10 : w.p ? 1 : 0;
    html += `<div class="pb ofc"><div class="ofr">${IC('心願', 2)}<b class="f16">${w ? esc(w.n) : '沒有特別的心願'}</b>${w ? `<span class="rsp"></span><span class="num s">${IC('時間', 1)}<b class="f14">${Math.max(0, w.until - S.day)} 月</b></span>` : ''}</div>${w ? `<span class="pbar"><i style="width:${clamp(wp * 100, 3, 100)}%;background:var(--gold)"></i></span>` : ''}</div>`;
    const tg = saveTarget(h), known = h.revealed || h.said === h.goal, showG = h.revealed ? h.goal : h.said;
    html += `<div class="pb ofc"><div class="ofr">${IC('生平', 2)}<b class="f14">人生目標</b><span class="rsp"></span><span class="f14 mu">${h.revealed ? '你已經看清楚了' : `${pron(h)}自己說的`}</span></div><b class="f22">${GOALS[showG].n}</b><div class="f14 mu">${famTxt(GOALS[showG].d, famOf(h))}</div>
      ${!h.revealed && h.clues ? `<div class="f14 dg o">你的觀察：有 ${h.clues} 件事跟${pron(h)}說的不太一樣</div>` : ''}
      ${tg && (known || tg.dream) ? `<div class="ofr f14"><span>${tg.dream ? '夢想：' : ''}${tg.n}</span><span class="rsp"></span><span>${fmt(Math.min(h.wallet, tg.t))} / ${fmt(tg.t)}</span></div><span class="pbar"><i style="width:${Math.min(100, h.wallet / tg.t * 100)}%;background:var(--ok)"></i></span>` : ''}
      ${h.goal === 'filial' && known ? `<div class="f14 mu">${famTxt('已經寄回老家', famOf(h))} ${gIC(fmt(h.sentHome || 0))}</div>` : ''}
      ${h.partner || h.married || h.house ? `<div class="f14 mu">${h.partner || h.married ? '對小孩的想法：' + KIDW[h.kidWish] : ''}${h.house ? ' · 有自己的房子' : ''}</div>` : ''}</div>`;
    const cs = chipsOf(h);
    html += `<details class="pb ofc hnow"><summary class="ofr">${IC('人際', 2)}<b class="f16">看${pron(h)}現在的樣子</b><span class="rsp"></span><b class="f16 mu">›</b></summary><div class="tags">${cs.map(([k, t]) => `<span class="tag ${k === 'g' ? 'g' : ''}" style="${k === 'r' ? 'border-color:var(--red);color:#b03a30' : k === '' ? 'border-color:#8a6a46;color:var(--muted)' : ''}">${t}</span>`).join('') || '<span class="f14 mu">一切如常</span>'}</div><div class="f14" style="line-height:1.6">${describe(h)}</div></details>`;
  }
  if (sheetT === 'hero' && SS('charm')) html += gearSlots(h);
  if (sheetT === 'hero' && SS('mind')) {   // v17.69 個性：六角形＋天賦六格＋最在乎的事；看不出來的＝鎖＋還要幾個月，點看得出來的跳說明
    const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);   // v17.102：陪他、聊心事會提早看出來
    html += hexRadar(h, ok, km);
    html += `<div class="pb ofc"><div class="hx6">${Object.keys(HEX).map(k => { const v = h.hex[k], T0 = HEX_TXT[k];
      return ok(k) ? `<span class="pb ns hxc"${TIPA('個性', hexWord(k, v), v >= 60 ? T0.hiE : v <= 40 ? T0.loE : '兩種情況都可能')}><b class="f14">${hexWord(k, v).replace(/^比較/, '').replace(/^介於(.)(.)和.*/, '$1$2之間')}</b></span>`
        : `<span class="pb ns hxc lk"${TIPA('鎖', `${T0.lo}／${T0.hi}`, `再相處 ${HEX_REVEAL[k] - km} 個月才看得出來`)}>${IC('鎖', 1)}${IC('時間', 1)}<b class="f14">${HEX_REVEAL[k] - km}月</b></span>`; }).join('')}</div></div>`;
    html += `<div class="pb ofc"><div class="ofr">${IC('心情', 2)}<b class="f16">最在乎的事</b></div>${h.des.map((k, i) => `<div class="ofr dsr"><b class="f22 mu">${i + 1}</b>${desKn(h, i) ? `<b class="f16"${TIPA('心情', DESIRES[k].n, famTxt(DESIRES[k].d + '。會怎樣：' + DES_FX[k], famOf(h)))}>${DESIRES[k].n}</b><span class="f14 mu">${famTxt(DESIRES[k].d, famOf(h))}</span>` : `${IC('鎖', 1)}<b class="f14">？</b><span class="f14 mu">${i === 0 ? '許心願時會知道' : '一起出去時他自己說了才知道'}</span>`}</div>`).join('')}</div>`;
  }
  if (SS('news')) { const nw = (S.news || []).slice().reverse();
    const nic = t => /病好|康復|出院/.test(t) ? '打勾' : /病|受傷|過世|離世|倒下/.test(t) ? '生病' : /交往|結婚|告白|喜歡/.test(t) ? '戀人' : /金獅|銀月|對手|阿雷|阿凱|阿亞|小蒂/.test(t) ? '對手' : /大賞|武鬥|冠軍|獎/.test(t) ? '代表作' : /退休|出生|長大/.test(t) ? '心情' : '近況';   // v17.83
    html += `<div class="sec2 f16 mu">村子近況</div>` + (nw.length ? `<div class="pb nwl">${nw.map(x => `<div>${IC(nic(x.t), 2)}<span class="f16">${esc(x.t)}</span><small class="mu">${S.day - x.d <= 0 ? '這個月' : (S.day - x.d) + ' 月前'}</small></div>`).join('')}</div>` : '<div class="pb ofc f14 mu">最近很平靜</div>'); }
  if (SS('ledger')) {   // v17.67：人情帳新版，一組一張卡
    const owe = S.npcs.filter(n => n.alive && n.owe), fav = S.queue.filter(it => it.favor), comps = S.npcs.filter(canComp), helped = (h.mem || []).filter(m => m.k === 'helped').slice(-5).reverse();
    const pa = h.partner && npc(h.partner), sick = S.npcs.filter(n => n.alive && (n.sick || 0) > dk() && n.aff >= 35);
    const grp = (ic, t, rows) => rows.length ? `<div class="pb lgc"><div class="lgh">${IC(ic, 2)}<b class="f16">${t}</b></div>${rows.join('')}</div>` : '';
    const row = (nm, right, npcId) => `<div class="lgr"${npcId ? ` data-np="${npcId}" role="button"` : ''}><b class="f22">${esc(nm)}</b><span class="rsp"></span>${right}</div>`;
    const tm = (n, red) => `<span class="num s${red ? ' cr' : ''}">${IC('時間', 2)}<b>${Math.max(0, n)} 月</b></span>`;
    const out = grp('金幣', '欠錢', owe.map(n => row(n.name, `<span class="num s">${IC('金幣', 2)}<b>${fmt(n.owe.g)}</b></span>${tm(n.owe.due - S.day, n.owe.due - S.day <= 1)}`, n.id)))
      + grp('幫忙', '答應幫忙', fav.map(it => row(it.n.replace(/^幫/, '').replace(new RegExp('^' + ((npc(it.favor) || {}).name || '@@')), ''), tm(it.until - S.day, it.until - S.day <= 1))))
      + grp('生病', '生病中', sick.map(n => row(n.name, tm(n.sick - dk()).replace(' 月', ' 週'), n.id)))
      + grp('一起出任務', '可以一起出任務', comps.map(n => row(n.name, `<span class="num s">${IC('戰力', 2)}<b class="cg">+${Math.round(n.pw * 100)}%</b></span>${compCost(n) ? `<span class="num s">${IC('金幣', 2)}<b>${fmt(compCost(n))}</b></span>` : ''}`, n.id)));
    html += out || `<div class="pb care f16 mu">目前沒有人情往來</div>`;
    if (helped.length) html += grp('幫忙', `${h.name}幫過的人`, helped.map(m => `<div class="lgr f14"><span>${esc(m.n)}</span><span class="rsp"></span><span class="mu">${ym(m.d)}</span></div>`));
  }
  if (sheetT === 'hero' && SS('ppl')) html += heroPplView(h);   // v19.8（K4-1d）
  if (sheetT === 'hero' && SS('album')) html += albumView(h);   // v19.8（K4-1e）
  if (SS('pplall')) {   // v17.67：身邊新版：頭像一排四個、關係用愛心；點頭像跳小框
    const live = S.npcs.filter(n => n.alive).sort((a, b) => (b.id === h.partner) - (a.id === h.partner) || b.aff - a.aff), gone = S.npcs.filter(n => !n.alive).slice(-8);
    const [liveP, liveBar] = pager('ppl', live, 12);   // v21.01：一頁 12 個
    html += `<div class="pgrid2">` + liveP.map(n => { const r = relKind(n), sk = (n.sick || 0) > dk();
      return `<button class="pb pt2 r-${r}" data-np="${n.id}"><span class="pa2" style="background:${roleBg(n)}">${pimg(n, sk ? 'sick' : 'normal')}${sk ? `<i class="psk">${IC('生病', 1)}</i>` : ''}</span><b>${esc(n.name)}</b><span class="hts">${relIcons(n)}</span></button>`; }).join('') + '</div>' + liveBar;
    if (gone.length) html += `<div class="f14 mu" style="margin:4px 2px 8px">已經不在：${gone.map(n => `${esc(n.name)}（${relWord(n)}）`).join('、')}</div>`;
  }
  if (sheetT === 'quest' && SS('q')) html += questListView(h);   // v19.8（K4-2a）
  if (sheetT === 'quest' && SS('biz')) html += bizView(h);   // v19.9（K4-2c 甲）
  if (sheetT === 'quest' && SS('book')) html += clueView();
  if (sheetT === 'quest' && SS('hid')) html += hidView();   // v21.02：傳聞自己一頁
  if (typeof tabs8 === 'function') html += tabs8(h);   // v20.25：選單補的新分支（tabs8.js）   // v19.9（K4-2d 甲：線索板）
  if (sheetT === 'menu') html += menuView();
  if (sheetT === 'mail') html += mlView();   // §K2-12
  if (sheetT === 'agent') html += SS('cls') ? classView() : agentView();   // v19.9（經-4）
  if (sheetT === 'quest' && SS('sch')) {   // v17.66：排程和挑任務合成一頁（design/ui/草圖_任務.png）
    const eta = etaList(), busyD = h.act === 'mission' ? Math.max(0, actWk(h)) : (h.bedDays || 0) + (h.visit || 0) + (h.goneDays || 0), mo0 = S.day % 12;
    const qIc = it => it.kind === 'rest' ? '休息' : it.kind === 'gate' || it.kind === 'dun' ? '危險' : it.kind === 'ag' ? '事務所' : '任務';
    const zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險';
    const pol = S.autonomy || 'ask', PIC = { mine:'鎖', ask:'問號', free:'放手' }, PN = { mine:'由我安排', ask:'先問我', free:'放手' };
    const lateOf = i => { const it = S.queue[i]; return !!(it.until && dkMo(eta[i]) > it.until); };
    let top = `<div class="qsch"><div class="qsh"><b class="f16">排程</b><span class="rsp"></span><button class="pb qib${qSel === 'plan' ? ' g' : ''}" data-qs="plan" aria-label="沒排程時去哪">${IC(zIc(S.plan || 0), 2)}</button><button class="pb qib${qSel === 'auto' ? ' g' : ''}" data-qs="auto" aria-label="自己接任務">${IC(PIC[pol], 2)}</button></div><div class="qslots">`;
    for (let i = 0; i < Q_MAX; i++) { const it = S.queue[i];
      if (!it) { top += `<button class="qslot em${qSel === 'add' && i === S.queue.length ? ' sel' : ''}" data-qs="add" aria-label="排進排程">${IC('加號', 3)}</button>`; continue; }
      const st = eta[i] - dk(), en = st + estDays(h, it) - 1, late = lateOf(i), wkT = k => { const w = wkOf() + k; return `${(S.day + Math.floor(w / WK)) % 12 + 1}月${w % WK + 1}週`; };
      top += `<button class="pb qslot ${it.kind === 'rest' ? 'b' : 'gn'}${qSel === i ? ' sel' : ''}${late ? ' late' : ''}${it.fl && Date.now() - it.fl < 4000 ? ' qfl' : ''}" data-qs="${i}">${IC(qIc(it), 2)}<b>${esc(it.n.replace(/^升格考核：/, '考核：'))}</b><small>${wkT(st)}${en > st ? '～' + wkT(en) : ''}</small></button>`; }
    top += `</div>`; const t0 = top.length;
    // 點了才出現的一行：排程格（往前移、刪除）、空格（休息、挑任務）、沒排程時去哪、自己接任務
    if (typeof qSel === 'number' && S.queue[qSel]) { const it = S.queue[qSel];
      top += `<div class="qact"><span class="f14">${esc(it.n)}${lateOf(qSel) ? ' <b class="cr">會趕不上期限</b>' : it.until ? ` · ${dueTxt(it.until)}` : ''}${it.by === 'hero' ? ` · ${pron(h)}自己排的` : ''}</span><span class="rsp"></span>${qSel ? `<button class="pb qib" data-q="up" data-i="${qSel}" aria-label="往前移">${IC('往上', 2)}</button>` : ''}<button class="pb qib" data-q="del" data-i="${qSel}" aria-label="刪除">${IC('刪除', 2)}</button></div>`; }
    if (qSel === 'add') top += `<div class="qact"><button class="pb qbtn" data-rest="1">${IC('休息', 2)}排一個月休息</button><button class="pb qbtn" data-qs="pick">${IC('任務', 2)}挑任務</button></div>`;
    if (qSel === 'plan') { const tz = topZ();
      top += `<div class="qact wrap"><span class="f14 mu">沒排程時，每天去哪（${pron(h)}不一定會照做）</span><div class="qzs">${[-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)].map(z => { const i = z + 1, d = z >= 0 ? danger(ratio(h, zD(z))) : null;
        return `<button class="pb qz${(S.plan || 0) === i ? ' g' : ''}" data-p="${i}">${IC(zIc(i), 2)}<b>${z >= 0 ? ZONES[z].n : '休息'}</b><span>${d ? Array.from({ length:d.i + 1 }, () => IC('危險', 1)).join('') : IC('體力', 1)}</span></button>`; }).join('')}</div></div>`; }
    if (qSel === 'auto') top += `<div class="qact wrap"><span class="f14 mu">${pron(h)}可以自己接任務嗎？</span><div class="qzs">${Object.keys(PN).map(k => `<button class="pb qz${pol === k ? ' g' : ''}" data-auto="${k}">${IC(PIC[k], 2)}<b>${PN[k]}</b></button>`).join('')}</div></div>`;
    const acts = top.slice(t0);   // v19.8（K4-2b）：點格子出現的那一行，接在新排程表下面
    // 12 個月小條：綠＝任務、藍＝休息、灰＝臥床或不在；紅字＝這個月
    const cells = Array(12).fill('');
    for (let c = 0; c < Math.min(12, busyD); c++) cells[c] = h.act === 'mission' ? 'gn' : 'gy';
    S.queue.forEach((it, i) => { const st = eta[i] - dk(), en = st + estDays(h, it) - 1; for (let c = Math.max(0, st); c <= Math.min(11, en); c++) cells[c] = lateOf(i) ? 'rd' : it.kind === 'rest' ? 'b' : 'gn'; });
    top += `<div class="qcal">${cells.map((k, c) => `<span><i class="${k}"></i><small class="${c ? '' : 'cr'}">${(wkOf() + c) % WK + 1}</small></span>`).join('')}</div></div>`;
    html += dutyCard(h) + schedView(h);   // v21.10：必做的事放最上面
    if (false) {
    // 挑任務
    if (typeof tmSweep === 'function') tmSweep();   // v18.52：限時／不限時標記（限時報酬 ×1.3）
    const F = S.takeF || 'all', all = [...S.agTasks.map(o => [o, true, 0]), ...S.offers.map(o => [o, false, 0]), ...S.queue.filter(it => it.kind !== 'rest' && it.kind !== 'gate').map(o => [o, o.kind === 'ag', 1])];
    const due = o => o.until && o.until - S.day <= 2;
    const cnt = { all:all.length, offer:all.filter(x => !x[1]).length, ag:all.filter(x => x[1]).length, due:all.filter(([o]) => due(o)).length };
    html += `<div class="qflt" id="qflt">${[['all', ''], ['offer', '任務'], ['ag', '事務所'], ['due', '時間']].map(([k, ic]) => `<button class="pb${F === k ? ' g' : ''}" data-tf="${k}">${ic ? IC(ic, 2) : '<b class="f16">全</b>'}<b>${cnt[k]}</b></button>`).join('')}</div>`;
    const list = all.filter(([o, ag]) => F === 'all' || (F === 'ag' ? ag : F === 'offer' ? !ag : due(o))).sort((x, y) => x[2] - y[2] || (x[0].until || 1e9) - (y[0].until || 1e9));
    html += list.length ? `<div class="qgrid2">${list.map(([o, ag, inQ]) => qCard2(h, o, ag, inQ)).join('')}</div>` : `<div class="pb care f16 mu">這一類目前沒有任務</div>`;
    if (typeof matReqView === 'function') html += matReqView(h);   // v18.48：素材委託
  } }
  if (false) {
    html += `<div class="sec">事務所任務（替事務所賺名聲和代表作，${pron(h)}只拿一成）</div>`;
    if (!S.agTasks.length) html += '<div class="card k">目前沒有事務所任務，每 6 天會有新的</div>';
    if (S.agTasks.length) html += `<div class="hscroll">${S.agTasks.map(o => qCard(h, o, true)).join('')}</div>`;
  }
  if (false) {
    html += `<div class="sec">一般委託（每 5 天換一批，${pron(h)}照你的抽成分錢）</div>`;
    if (!S.offers.length) html += '<div class="card k">目前沒有委託</div>';
    if (S.offers.length) html += `<div class="hscroll">${S.offers.map(o => qCard(h, o, false)).join('')}</div><div class="k" style="font-size:12px">左右滑動看更多，點卡片安排出發成員</div>`;
  }
  if (sheetT === 'gear' || sheetT === 'hero') { if (sheetT === 'gear') {
    { const up = upkeep() + (S.loan ? Math.min(LOAN_PAY, S.loan) : 0), mo = up > 0 ? Math.floor(Math.max(0, S.gold) / up) : 99;
      if (false) html += `<div class="g3"><span class="pb num"${TIPA('金幣')}>${IC('金幣', 2)}<b>${fmt(S.gold)}</b></span><span class="pb num cr"${TIPA('下降', '每月開銷', '每個月固定花掉的錢（含還債）')}>${IC('下降', 2)}<b>${fmt(up)}/月</b></span><span class="pb num${mo < 6 ? ' cr' : ''}"${TIPA('時間', '還能撐多久', '不賺錢的話，事務所的錢還能付幾個月開銷')}>${IC('時間', 2)}<b>${mo >= 99 ? '很久' : mo + ' 月'}</b></span></div>`; }
    }
    if (SS('gear')) html += sheetT === 'hero' ? heroGearView(h) : shopView(h);   // v19.8（K4-1c）
    if (SS('pot')) html += potView(h);   // v19.7（K4-4b）；v21.81 一種藥水一行
    if (SS('chest')) html += chestView(h);   // v19.7（K4-4c）
    if (SS('day') && typeof dayView === 'function') html += dayView(h);   // §K4-店：今天的貨（dayshop.js）
    if (SS('gem')) html += gemView();   // §K4-鑽（gemshop.js）
    if (SS('tkt')) html += tktView();   // §K4-券
    if (SS('shop')) html += storeView(h);   // v19.7（K4-4f）
    if (SS('mat')) html += matView(h);   // v18.47
    if (SS('smith')) html += smithView(h);   // v19.6（K4-4d）
    if (SS('proc')) html += procView(h);   // v19.6（K4-4e）
    if (SS('caravan')) html += caravanView(h);
    if (SS('care')) html += careView(h);   // v22.10（開發者 12/15 照顧頁討論）：分「他的身體」「送他的」兩區、按了你陪他做（js/care.js）
  }
  if (sheetT === 'hero' && SS('life') && ['mem', 'album'].includes(S.lifeT)) S.lifeT = 'log';   // v20.23：回憶、相簿搬到「回憶」按鈕
  const lifeIs = k => sheetT === 'hero' && ((SS('life') && (S.lifeT || 'log') === k) || (SS('mem') && k === 'mem'));
  if (sheetT === 'hero' && SS('life')) html += `<div class="lsub">${[['log', '年表', '排程'], ['mem', '回憶', '心情'], ['regret', '遺憾', '危險'], ['own', '自己買', '金幣'], ['album', '相簿', '生平'], ['ach', '成就', '代表作']].filter(([k]) => k !== 'mem' && k !== 'album').map(([k, n, ic]) => `<button class="pb${(S.lifeT || 'log') === k ? ' g' : ''}" data-lt="${k}">${IC(ic, 1)}<span>${n}</span></button>`).join('')}</div>`;
  if (lifeIs('log')) {
    const rg = regrets(h), hp = happyOf(rg), rgn = rg.filter(r => r.lv).length, wn = (h.mem || []).filter(m => m.k === 'wishOk').length;
    html += `<div class="pb ofc"><div class="lfh"><b class="f16">${esc(h.name)}</b><small>・當勇者第 ${Math.floor((S.day - (h.joined != null ? h.joined : h.born)) / 12) + 1} 年</small></div>
      <div class="lf3b"><div${TIPA('心情', '幸福感', '如果人生現在結束的幸福感')}><small>幸福感</small><b>${IC('心情', 2)}${hp}</b></div><div${TIPA('名聲', '心願達成', '達成過幾次心願')}><small>心願達成</small><b>${IC('名聲', 2)}${wn} 次</b></div><div${TIPA('危險', '遺憾', '現在有幾個遺憾（看「遺憾」分頁）')}><small>遺憾</small><b>${IC('危險', 2)}${rgn} 個</b></div></div></div>`;   // v21.16（草圖 O，開發者「年表看不懂」）：寫出幾歲、還有幾年、三個數字加字和單位
    const LF = [['all', '', null], ['glory', '名聲', '#f2c14e'], ['hurt', '生病', '#ff7b7b'], ['love', '戀人', '#e88aa8'], ['gain', '金幣', '#6fcf97']], lf = S.lifeF || 'all', lc = (LF.find(x => x[0] === lf) || [])[2];
    const LFN = { all:'全部', glory:'大事', hurt:'受傷生病', love:'感情', gain:'賺錢' };   // v21.16：篩選改成字
    html += `<div class="lflt lflt2">${LF.map(([k]) => `<button class="pb${lf === k ? ' g' : ''}" data-lf="${k}"><span>${LFN[k]}</span></button>`).join('')}</div>`;
    const logs = [...h.log].reverse().filter(e => !lc || lifeColor(e.t) === lc);
    const [lpg, lbar] = pager('life', logs, 4);   /* v21.10（12/9 甲）：訊息列兩行時也放得下 */   // v21.02（一頁放完②）：年表一頁 5 筆，多了左右翻
    html += logs.length ? `<div class="pb ofc tline tline2">${lpg.map(e => `<div class="te"><span class="dot2" style="background:${lifeColor(e.t)}"></span><div class="ag">${ym(e.d || 0).replace(' 年 ', '年').replace(' 月', '月')}</div><div class="tx">${esc(e.t)}</div></div>`).join('')}</div>${lbar}` : `<div class="k">${lc ? '這一類還沒有發生過' : '還沒有發生值得記下的事'}</div>`;
  }
  if (lifeIs('own')) {   // v21.16（草圖 O，開發者 12/9「自己買看起來很亂」）：上面錢包、這一年花了多少；每筆一行：種類＋東西＋價錢＋月份
    const bs = (h.buys || []).filter(b => b.k !== '自己安排' && !/自己接了/.test(b.t)).slice().reverse(), price = t => { const m = String(t).match(/（([\d,]+) 金）$/); return m ? +m[1].replace(/,/g, '') : 0; };
    const kind = b => { const k = b.k || (/強化/.test(b.t) ? '自己強化' : /藥水/.test(b.t) ? '自己買藥' : /看了醫生|看病/.test(b.t) ? '自己看病' : /進修/.test(b.t) ? '自費進修' : ''); return { 自己強化:['上升', '強化'], 自己買藥:['醫務室', '藥水'], 自己看病:['生病', '看病'], 自費進修:['經驗', '進修'], 櫃子拿藥:['醫務室', '櫃子拿'] }[k] || ['金幣', '買']; };
    const short = t => { let x = String(t).replace(h.name, '').replace(/（[\d,]+ 金）$/, '').replace(/^用自己的錢/, '').replace(/^你不在的時候，/, ''); const m = x.match(/^把(.+?) \+\d+ ?強化到 (\+\d+)$/) || x.match(/^把(.+?) ?強化到 (\+\d+)$/); if (m) return `${m[1]} → ${m[2]}`; return x.replace(/^自己掏錢去/, '').replace(/^自己花錢/, '').replace(/^買了 ?/, ''); };
    const yr = bs.filter(b => b.d > S.day - 12).reduce((a, b) => a + price(b.t), 0), [pg, bar] = pager('own', bs, 6);
    html += `<div class="ow1"><div><small>${pron(h)}的錢包</small><b>${gIC(fmt(h.wallet))}</b></div><div><small>這一年自己花了</small><b>${gIC(fmt(yr))}</b></div></div><div class="owh">${h.name}會自己出錢強化裝備、買藥水、看病、進修。花多少看${pron(h)}的人生目標（${GOALS[h.goal].n}）</div>`;
    html += bs.length ? `<div class="owl">${pg.map(b => { const [ic, tg] = kind(b), p = price(b.t); return `<div class="owr">${IC(ic, 2)}<span class="tg">${tg}</span><span class="nm">${esc(short(b.t))}</span>${p ? `<span class="pr">${gIC(fmt(p))}</span>` : ''}<span class="dt">${ym(b.d)}</span></div>`; }).join('')}</div>${bar}` : '<div class="card k">還沒有自己買過東西</div>'; }
  if (lifeIs('mem')) {   // v21.26（草圖 草圖_回憶頁.png）：只列你和他之間的事；一件一張卡（年月、發生什麼、他當時說的話），一頁 4 張左右翻；只寫幾件、不顯示分數
    if (typeof keepFill === 'function') keepFill(h);
    const bs = [...(h.keep || [])].reverse(), g = bs.filter(b => b.s > 0).length, bd = bs.length - g, [pg, bar] = pager('bond', bs, 4);
    html += `<div class="bdsum"><div><b class="cg">${g} 件</b><small>${pron(h)}感激的事</small></div><div><b class="cr">${bd} 件</b><small>${pron(h)}過不去的事</small></div></div>`;
    html += bs.length ? pg.map(b => { const B = KEEP[b.k] || {}; return `<div class="bdc ${b.s > 0 ? 'gd' : 'bd'}"><small>${ym(b.d)}・${KEEP_C[B.c] || ''}</small><div>${esc((b.s > 0 ? B.g : B.b) || '')}</div>${b.q ? `<q>${esc(b.q)}</q>` : ''}${(b.e || []).map(e => `<i>${ym(e.d)}，${pron(h)}又說：${esc(e.q)}</i>`).join('')}</div>`; }).join('') + bar : `<div class="card k">還沒有。你替${pron(h)}做的決定、${pron(h)}對你說的心裡話，${pron(h)}會記在這裡</div>`;
  }
  if (lifeIs('album') && typeof albumView === 'function') html += albumView(h);   // v17.102
  if (lifeIs('ach') && typeof achView === 'function') html += achView(h);
  if (lifeIs('regret')) {
    const rg = regrets(h), hp = happyOf(rg), TIP = ['讓' + pron(h) + '多自己做決定：放寬「自己接任務」、少硬排' + pron(h) + '不想做的事', '多排休息，別讓' + pron(h) + '體力一直見底', '多回應' + pron(h) + '說的話，少「已讀不回」，偶爾關心一下', '讓' + pron(h) + '交朋友：請客、帶朋友一起出任務', '照顧' + pron(h) + '的心情：心願、稱讚、請喝一杯'];
    const hc = hp >= 70 ? 'cg' : hp >= 40 ? 'co' : 'cr', hb = hp >= 70 ? '#43c878' : hp >= 40 ? '#f08a3c' : '#e84537';   // v17.83 新版
    html += `<div class="pb ofc rgh"${TIPA('心情', '幸福感', '每個遺憾扣 10～20 分，結局時會寫進勇者牆')}><div class="ofr">${IC('心情', 3)}<b class="f22 ${hc}" style="font-size:30px">${hp}</b><span class="f14 mu">如果現在結束，${pron(h)}的幸福感</span></div><span class="pbar"><i style="width:${clamp(hp, 2, 100)}%;background:${hb}"></i></span></div>`;
    html += rg.map((r, i) => `<div class="pb rgc2"><div class="rgt">${r.lv ? IC('打叉', 2) : IC('打勾', 2)}<b class="f16">${r.n}</b><span class="lv3"${TIPA('危險', ['沒有遺憾', '有點遺憾', '很遺憾'][r.lv], '')}>${[0, 1, 2].map(k => `<i class="${k < r.lv + (r.lv ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</span></div><div class="f14 mu">${r.why}</div>${r.lv ? `<div class="f14 cg rgf">${IC('上升', 1)}<b>${TIP[i]}</b></div>` : ''}</div>`).join('');
  }
  if (SS('wall')) {
    if (!S.wall.length) html += '<div class="pb ofc f14 mu">還沒有前人。你現在帶的是第一代。</div>';   // v17.83 新版：一代一張卡，中間的線寫怎麼接班
    else html += `<div class="wl2">` + [...S.wall].map((w, i) => { const ec = /戰死|離世/.test(w.end) ? 'r' : /離開/.test(w.end) ? 'o' : /傳奇/.test(w.end) ? 'p' : 'g', hc = w.happy >= 70 ? 'cg' : w.happy >= 40 ? 'co' : 'cr';
      return `${i ? `<div class="wlk f14">${esc(w.rel || '公會介紹的新人')}</div>` : ''}<div class="pb wc2"><span class="wav">${IC('歷代', 2)}</span><div><div class="enm"><b class="f22">${esc(w.name)}</b><span class="pb ns etag ${ec}">${esc(w.end)}</span></div>
        <div class="f14 mu">第 ${w.gen} 代・${esc(w.cls)}・Lv${w.lv}</div>${w.happy != null ? `<span class="num s">${IC('心情', 1)}<b class="f16 ${hc}">幸福 ${w.happy}</b></span>` : ''}
        <div class="f14">${esc(w.why)}</div>${typeof wallAlbum === 'function' ? wallAlbum(w) : ''}</div></div>`; }).join('') + `<div class="wlk f14">${esc(h.rel || '')}</div><div class="pb wc2 now"><span class="wav">${pimg(h)}</span><div><div class="enm"><b class="f22">${esc(h.name)}</b><span class="pb ns etag y">現在</span></div><div class="f14 mu">第 ${h.gen} 代・${jobName(h)}・Lv${h.lv}</div></div></div></div>`;
  }
  if (sheetT === 'office') html += officeView(h);
  if (sheetT === 'office' && SS('comp')) {   // v20.24：財務 › 同業排名（舊的排名卡搬出來）
    const all = [...S.rivals.filter(r => !r.abroad).map(r => ({ n:r.n, fame:r.fame })), { n:agName() + '事務所', fame:S.fame, me:1 }].sort((a, b) => b.fame - a.fame), mx = Math.max(1, ...all.map(x => x.fame)), my = all.findIndex(x => x.me);
    html += `<div class="pb ofc rk2"><div class="ofr">${IC('名聲', 2)}<b class="f16">你排第 ${my + 1}／${all.length}</b>${my > 0 ? `<span class="rsp"></span><span class="f14 mu">差上一名 ${fmt(Math.round(all[my - 1].fame - S.fame))} 名聲</span>` : ''}</div>${all.map((x, i) => `<div class="rkr${x.me ? ' me' : ''}"><b class="f14">第 ${i + 1}</b><span class="f16">${esc(x.n)}</span><span class="rsp"></span><span class="num s">${IC('名聲', 1)}<b class="f14">${fmt(Math.round(x.fame))}</b></span></div>`).join('')}</div>`; }   // v21.10（12/9 依建議）：排名併成一張、拿掉長條   // v19.10（K4-3）：事務所 6 頁（office9.js）
  if (sheetT === 'office' && SS('comp') && featOn('rv') && typeof rvView === 'function') html += rvView(1);   // v21.09：對手動向併進來（v21.10：小卡兩欄）
  if (false) {   // v17.68：事務所新版（design/ui/草圖_事務所.png）
    const rk = rankOf(), nx = RANKS[rk + 1];
    if (SS('main')) {
      const req = nx ? rankReqL(rk + 1) : [];
      html += `<div class="pb ofc"><b class="f22">${esc(rankName(rk))}</b><div class="ofl"><span class="f14 mu">${rk + 1} / ${RANKS.length}</span><span class="pbar"><i style="width:${(rk + 1) / RANKS.length * 100}%;background:var(--gold)"></i></span></div>
        ${nx ? `<div class="ofr"><b class="f14">升格</b>${req.map(([ic, ok, d, nm]) => `<span class="num s"${TIPA(ic, nm, ok ? '已經達到' : '還沒達到')}>${IC(ic, 2)}<b class="f14">${esc(d)}</b>${IC(ok ? '打勾' : '打叉', 1)}</span>`).join('')}</div>
        <div class="ofr cg">${IC('上升', 1)}<b class="f14">${esc((unlockMsg(rk + 1) || '委託報酬變高').replace(/^[，。]/, ''))}</b></div>` : '<div class="f14 mu">已經是最高等級</div>'}</div>`;
      html += `<div class="g2n"><span class="pb num"${TIPA('金幣')}>${IC('金幣', 2)}<b>${fmt(S.gold)}</b></span><span class="pb num"${TIPA('名聲', '名聲', '事務所任務、委託、魔王、寶物、心願都會加；醜聞會扣')}>${IC('名聲', 2)}<b>${fmt(Math.round(S.fame))}</b></span><span class="pb num"${TIPA('口碑', '口碑', '你怎麼對待勇者；越低，下一代願意簽約的人越少')}>${IC('口碑', 2)}<b>${Math.round(S.rep)}</b></span><span class="pb num cr"${TIPA('下降', '每月開銷', '每個月固定花掉的錢（含還債）')}>${IC('下降', 2)}<b>${fmt(upkeep() + (S.loan ? Math.min(LOAN_PAY, S.loan) : 0))}/月</b></span></div>`;
      { const rp = clamp(S.rep, 0, 100), RC = ['#e84537', '#ec6a3a', '#f08a3c', '#f5a640', '#f7c94a', '#c8d25a', '#9fd06a', '#7cc87a', '#5cbf7c', '#43b878'];
        html += `<div class="pb ofc"${TIPA('口碑', '口碑', (S.repLog || []).slice(-1).map(x => `最近：${x.why} ${x.v > 0 ? '+' : ''}${x.v}`)[0] || '最近沒有大事影響口碑')}><div class="ofr">${IC('口碑', 2)}<b class="f16">${Math.round(rp)} / 100</b></div>
          <div class="ofr">${IC('危險', 2)}<span class="lv10">${RC.map(c => `<i style="background:${c}"></i>`).join('')}<b class="tri" style="left:${rp}%"></b></span>${IC('心情', 2)}</div></div>`; }
      { const hs = (S.finH || []).slice(-6);
        if (hs.length < 2) html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16">每月淨賺</b></div><div class="f14 mu">再過幾個月，這裡會畫出每月賺賠</div></div>`;
        else { const nets = hs.map(x => Math.round(Object.values(x.c || {}).reduce((a, v) => a + v, 0))), mx = Math.max(1, ...nets.map(Math.abs));
          html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16">每月淨賺</b><span class="rsp"></span><i class="lgd g"></i><span class="f14">賺</span><i class="lgd r"></i><span class="f14">賠</span></div>
            <div class="nchart">${nets.map((v, i) => `<div class="nc"><div class="nu">${v >= 0 ? `<small class="cg">+${fmt(v)}</small><i class="g" style="height:${Math.max(2, v / mx * 40)}px"></i>` : ''}</div><div class="nd">${v < 0 ? `<i class="r" style="height:${Math.max(2, -v / mx * 40)}px"></i><small class="cr">${fmt(v)}</small>` : ''}</div><small class="nm">${(hs[i].d - 1 + 12) % 12 + 1}月</small></div>`).join('')}</div></div>`; } }
      if (S.infamySeen) html += infamyView();
      html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16" id="cutT">事務所留 ${cutOf('board')}%・勇者薪酬 ${100 - cutOf('board')}%${S.cutNext != null && S.cutNext !== S.cut ? `<small class="mu">（下個月起留 ${cutOf('board', S.cutNext)}%）</small>` : ''}</b><span class="rsp"></span><span class="f14 mu">${h.name}：「${S.cut <= 15 ? '佛心來的' : S.cut <= 25 ? '很公道' : S.cut <= 35 ? '還算合理' : S.cut <= 40 ? '有點多……' : '這是剝削'}」</span></div><input type="range" min="10" max="50" step="5" value="${S.cutNext ?? S.cut}" id="cutR" aria-label="抽成：往左少抽、往右多抽"><div class="f12 mu" id="cutD">${cutTxt(S.cutNext ?? S.cut)}</div></div>`;
    }
    if (SS('comp')) {   // 線上排名開放前：預設 100 家事務所（名字和名聲是暫時的，之後再討論）；不顯示敵意、先隱藏攻擊手段
      { const all = [...S.rivals.filter(r => !r.abroad).map(r => ({ n:r.n, fame:r.fame })), { n:'你的事務所', fame:S.fame, me:1 }].sort((a, b) => b.fame - a.fame), mx = Math.max(1, ...all.map(x => x.fame));   // v19.0：只比你、金獅、銀月三家（H4 對-5）
        html += `<div class="pb ofc">${all.map((x, i) => `<div class="rkr${x.me ? ' me' : ''}"><b class="f14">第 ${i + 1}</b><span class="f16">${esc(x.n)}</span><span class="rsp"></span><span class="num s">${IC('名聲', 1)}<b class="f14">${fmt(Math.round(x.fame))}</b></span></div><span class="pbar"><i style="width:${x.fame / mx * 100}%;background:var(--gold)"></i></span>`).join('')}</div>`; }
      html += eventView(h);
    }
    if (SS('fac')) {
      const FIC = { clinic:['醫務室', '休息', l => `-${l}月`], gym:['訓練室', '上升', l => `+${l * 12}%`], lounge:['休息', '壓力', l => `-${l * 4}`], intel:['情報站', '任務', l => `+${l}`], cellar:['酒窖', '心情', l => `+${l * 40}%`] };
      Object.keys(OFFICE).forEach(k => { const l = S.office[k] || 0, O = OFFICE[k], c = officeCost(k, l), F = FIC[k], mx = officeMax(), full = l >= mx;
        html += `<div class="pb care"><span class="cbi"${TIPA(F[0], O.n, l ? '現在：' + O.d(l) : '還沒蓋')}>${IC(F[0], 3)}</span><div class="cbm"><div class="ofr"><b class="f16">${O.n}</b>${lvSq(mx, l - 1)}</div><div class="cbe">${full ? `<b class="f14 mu">${l >= 5 ? '已滿級' : officeMax() < 4 ? '升上「王室御用經紀」才能再升' : '升上「英雄之家」才能再升'}</b>` : `<span class="num s"${TIPA(F[1], '下一級', O.d(l + 1))}>${IC(F[1], 2)}<b class="cg">${F[2](l + 1)}</b></span>`}</div></div>${full ? '' : priceBtn(`data-up="${k}"`, c, S.gold < c)}</div>`; });
    }
  }
  if (sheetT === 'set') {   // v17.70：設定新版（design/ui/草圖_設定.png）
    const cr = cloud.remote, newer = cr && (cr.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cr.gen !== S.gen || cr.day !== S.day);
    const cok = cloud.state === 'ok', cst = newer ? '雲端有比較新的進度' : cok ? (cloud.at ? '雲端已同步 ' + new Date(cloud.at).toLocaleTimeString('zh-TW', { hour:'2-digit', minute:'2-digit' }) + '，點一下立刻存' : '雲端已連上，點一下立刻存') : cloud.state === 'connecting' ? '雲端連線中' : '只存在這台裝置（沒有雲端存檔）';
    const alive = !['dead', 'retired', 'left'].includes(h.act);
    const seg = (opts, cur, attr) => `<span class="sseg">${opts.map(([v, lab]) => `<button class="pb${cur === v ? ' g' : ''}" ${attr}="${v}">${lab}</button>`).join('')}</span>`;
    const tgl = (on, attr) => `<button class="stg2${on ? ' on' : ''}" ${attr}="1" aria-label="開關"><i></i></button>`;
    const li = (ic, t, right, tip) => `<div class="sli"><span class="sic"${tip ? TIPA(ic, t, tip) : ''}>${IC(ic, 2)}</span><b class="f16">${t}</b><span class="rsp"></span>${right}</div>`;
    const stA = SS('set');   // v21.02：遊戲＝第幾代、遊戲、顯示；存檔和其他＝其餘
    if (stA) html += `<div class="pb ofc stcard"><div class="ofr">${IC('歷代', 2)}<div><b class="f16">第 ${S.gen} 代・${esc(h.name)}${alive ? '' : '（已結束）'}</b><div class="f14 mu">${ym(S.day)}</div></div><span class="rsp"></span><button class="scl" id="${cok ? 'bSaveNow' : 'bCloudSt'}" aria-label="${cst}">${IC('雲端', 2, !cok)}${cok && !newer ? IC('打勾', 1) : newer ? IC('驚嘆', 1) : ''}</button></div>
      ${newer ? `<div class="f14 cr">雲端有比較新的進度：第 ${cr.gen} 代「${esc(cr.name || '')}」，${ym(cr.day || 0)}</div><button class="pb sbtn" id="bCloud">載入雲端存檔（會覆蓋這台裝置）</button>` : ''}</div>`;
    if (stA) html += `<div class="ssec">遊戲</div><div class="pb sgp">${li('時間', '速度', seg([[1, '×1'], [3, '×3'], [10, '×10']], S.speed, 'data-spd'), 'x1：一個白天黑夜是一週，四週一個月；一個月約現實 8～9 分鐘（睡覺時加快）')}
      ${li('設定', '看選單時', seg([[0, IC('播放', 2)], [1, '慢'], [2, IC('暫停', 2)]], pref.sl ?? 1, 'data-sl'), '打開下方選單時，時間照常走／放慢成 1/4／先停住')}
      ${li('說明書', '新手教學', tgl(S.tut && S.tut.on, 'data-tut'), `碰到新東西時${pron(h)}會教你按哪裡；關掉之後隨時可以再打開`)}
      ${li('金幣', '月結卡', tgl(!S.mcQuiet, 'data-mcq'), '每個月結束時跳一張小卡：錢的進出、他這個月做了什麼。關掉就只在「事務所 › 收支」看')}
      ${li('時間', '他會關心你玩多久', tgl(pref.care !== 0, 'data-care'), `問你這次能待多久、玩久了勸你休息。關掉就都不說`)}
      ${li('暫停', '暫停', tgl(S.paused, 'data-stop'), `暫停時${pron(h)}不會過日子。離線時：每 ${OFF_MIN_PER_DAY} 分鐘＝1 個月，最多 ${OFF_MAX_DAYS} 個月（新手前兩個月離開不算時間）；你不在時${pron(h)}去田裡種田、不打架，要打的委託先放著，想接的任務等你回來決定`)}</div>`;
    if (stA) html += `<div class="ssec">顯示</div><div class="pb sgp">${li('文字', '字的大小', seg([[0, '中'], [1, '大']], pref.fz, 'data-fz'), '影響選單和對話')}${li('飄字', '飄字', tgl(pref.fx, 'data-fx'), '說話後在地圖上顯示數值和表情')}${li('喇叭', '音效', tgl(pref.snd !== 0, 'data-snd'), '按按鈕、打怪、拿到錢時的聲音。手機切成靜音也會聽不到')}${li('音符', '音樂', tgl(pref.mus !== 0, 'data-mus'), '背景音樂：在村子一首、出門打怪一首')}${pref.snd !== 0 || pref.mus !== 0 ? li('音量', '音量', seg([[0, '小'], [1, '中'], [2, '大']], pref.sv ?? 1, 'data-sv'), '') : ''}</div>`;   /* §K總-10 v22.91 音效 */
    if (!stA) { let arch = null; try { arch = JSON.parse(localStorage.getItem(ARCH_KEY) || 'null'); } catch (e) {}
    html += `<div class="ssec">存檔</div><div class="pb sgp">${li('還原', '清除前的進度', arch && arch.js ? `<button class="pb sbs${archArm ? ' warn' : ''}" id="bArch">${archArm ? '確定？' : '還原'}</button>` : `<button class="pb sbs" disabled>還原</button>`, arch && arch.js ? `改版清除舊紀錄時先收起來的：第 ${arch.gen || 1} 代「${arch.name}」，${ym(arch.day || 0)}。找回會取代現在這一局（現在這一局會先放進備份）` : '目前沒有收起來的舊進度')}
      ${li('匯出', '搬家', `<button class="pb sbs" id="bExp">匯出</button><button class="pb sbs" id="bImpShow">匯入</button>`, '匯出會得到一串文字，到別的裝置按「匯入」貼上即可')}
      <div class="smv"><small id="saveMsg" class="f14 mu"></small><textarea id="saveTxt" rows="2" style="display:none" aria-label="存檔文字"></textarea><div class="sseg" id="saveBtns" style="display:none"><button class="pb sbs" id="bCopy">複製</button><button class="pb sbs g" id="bImp">確定匯入</button></div></div></div>`;
    { const inApp = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
      html += `<div class="ssec">App</div><div class="pb sgp">${li('手機', '加到主畫面', inApp ? IC('打勾', 2) : `<span${TIPA('問號', '加到主畫面', 'iPhone：Safari 下方「分享」→「加入主畫面」。Android：Chrome 右上「⋮」→「加到主畫面」')}>${IC('問號', 2)}</span>`, inApp ? '正在用 App 模式玩：有網路時每次打開都會拿最新版' : '')}
        ${li('鈴鐺', '通知', PUSH_URL ? tgl(pref.push, 'data-push') : '<small class="f14 mu">還沒開通</small>', `離線補算滿 ${OFF_MAX_DAYS} 個月時提醒你；也可以每天固定時間提醒（那天玩過就不提醒）。iPhone 要從主畫面的 App 打開才能開`)}
        ${pref.push && PUSH_URL ? li('時間', '每天提醒', seg([['', '不要'], ['12:00', '12:00'], ['20:00', '20:00'], ['22:00', '22:00']], pref.daily ?? '20:00', 'data-pd')) : ''}
        ${pushMsg ? `<div class="f14 dg">${esc(pushMsg)}</div>` : ''}
        ${devShow ? li('重新整理', '載入最新版', `<button class="pb sbs" id="bReload">更新</button>`, '改完遊戲推上去後，按這裡立刻換新版（會先存檔）') : ''}</div>`; }
    if (devShow) html += `<div class="ssec">開發者</div><div class="pb sgp">${li('設定', '開發者試用', `<button class="pb sbs" id="bDev">打開</button>`, '看各地區的畫面（每條路線四層都打開），可以拖曳、放大縮小；不會改存檔')}</div>`;   // v19.77
    html += `<button class="pb sreset${resetArm ? ' arm' : ''}" id="bReset">${IC('危險', 2)}<b class="f16">${resetArm ? '再按一次：全部刪除重來' : '重新開始'}</b></button>${resetArm && S.gem && S.gem.b ? '<div class="f14 cr" style="text-align:center;margin-top:4px">用鑽石買的東西也會一起不見</div>' : ''}`;
    html += `<div class="stFoot" id="stVer">勇者經紀人 v23.44</div>`; }
  }
  B.innerHTML = html; B.scrollTop = st;
  { const v = $('stVer'); if (v) v.onclick = () => { devTap = (devTap || 0) + 1; if (devTap >= 5 && !devShow) { devShow = 1; renderSheet(); } }; }   // v21.07（評語 9）：版本號連點 5 下才出現開發者用的按鈕
  B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => setPlan(+b.dataset.p));
  B.querySelectorAll('[data-ota]').forEach(b => b.onclick = () => { if (typeof otSet === 'function') otSet(+b.dataset.ota); renderAll(); });   // §夜-3 v23.07：排程頁加班開關
  B.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { S.lifeT = b.dataset.lt; renderSheet(); });
  if (typeof lifeBind === 'function') lifeBind(B);
  B.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { sub.hero = b.dataset.ps; B.scrollTop = 0; renderSheet(); });
  B.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { S.lifeF = b.dataset.lf; if (typeof PG !== 'undefined') PG.life = 0; renderSheet(); });
  B.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => cvBuy(b.dataset.cv, +b.dataset.cp));
  B.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { S.takeF = b.dataset.tf; renderSheet(); });
  B.querySelectorAll('[data-qs]').forEach(b => b.onclick = () => { const v = b.dataset.qs;
    if (v === 'pick') { qSel = null; sub.quest = 'q'; B.scrollTop = 0; renderSheet(); return; }
    const k = /^\d+$/.test(v) ? +v : v; qSel = qSel === k ? null : k; renderSheet(); });
  B.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sub.quest = b.dataset.go; B.scrollTop = 0; renderSheet(); });
  B.querySelectorAll('[data-pz]').forEach(b => b.onclick = () => { if (typeof QPZ !== 'undefined') { QPZ = +b.dataset.pz; PG.qlist = 0; renderSheet(); } });   // v19.16：據點委託板
  B.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = S.offers.find(x => x.id === +b.dataset.o); if (o) openMission(o); });
  B.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { const o = S.agTasks.find(x => x.id === +b.dataset.ag); if (o) openMission(o); });
  B.querySelectorAll('[data-bye]').forEach(b => b.onclick = () => { const [id, rid] = b.dataset.bye.split('|'); if (typeof byeTaskGo === 'function') byeTaskGo(id, rid); });   // v21.99：託付的事
  B.querySelectorAll('.qcard[role=button]').forEach(c => c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
  B.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => schedPop(+b.dataset.sc));
  B.querySelectorAll('[data-scp]').forEach(b => b.onclick = () => { SCHP += +b.dataset.scp; renderSheet(); });   // v22.35：排程翻頁
  B.querySelectorAll('[data-pzp]').forEach(b => b.onclick = () => planPop());
  B.querySelectorAll('[data-rvlog]').forEach(b => b.onclick = () => openPop(`<div class="nwl pop" style="max-height:55vh;overflow:auto">${(S.rvLog || []).slice().reverse().map(x => `<div>${IC('對手', 2)}<span class="f16">${esc(x.t)}</span><small class="mu">${ym(x.d)}</small></div>`).join('')}</div>`, '對手動向紀錄', '對手'));   // v21.10   // v21.10：點月份跳小窗
  B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => qDo(b.dataset.q, +b.dataset.i));
  function qDo0(q, i){ const h = H(); qSel = null;
    if (q === 'del') { const it = S.queue.splice(i, 1)[0]; if (it && it.by === 'hero') { adj('trust', -3 - dw(h, 'independence') * 3); adj('mood', -3); say(pickS(['……那是我自己排的耶', '好吧，你說了算'])); } if (it && it.kind === 'ag' && S.day < it.until) S.agTasks.push(it); else if (it && it.kind === 'offer') S.offers.push(it); }
    else if (q === 'up' || q === 'pin') qPin(i, 1);   // v22.35（他挑，你可以插隊）：原本的「往前排」改成「排到最前面」，那件他就先做
    else if (q === 'unpin') qPin(i, 0);
    queueComment(); renderAll(); }
  qDo = qDo0;
  B.querySelectorAll('[data-treat]').forEach(b => b.onclick = () => { const n = npc(b.dataset.treat); if (!n || S.gold < 30) return; S.gold -= 30; finAdd('treat', -30); n.treat = S.day; affAdd(n.id, 4); toast(`${H().name}和${n.name}吃了頓飯`); renderAll(); });
  B.querySelectorAll('[data-auto]').forEach(b => b.onclick = () => { qSel = null; const k = b.dataset.auto, old = S.autonomy || 'ask'; if (k === old) return; S.autonomy = k;
    if (k === 'free') { adj('mood', 3 + dw(h, 'independence') * 5); adj('trust', 2); addMsg('me', '之後你想接什麼就自己接吧'); say(dw(h, 'independence') ? '真的嗎？太好了！' : '好，我會挑適合自己的'); }
    else if (k === 'mine') { if (dw(h, 'independence')) { adj('mood', -6); adj('trust', -3); } addMsg('me', '之後的工作都由我來排'); say(dw(h, 'independence') ? '……又要什麼都聽你的' : '好，聽你安排'); }
    else { addMsg('me', '想接什麼可以，但先問過我'); say('嗯，我會先問你'); }
    renderAll(); });
  B.querySelectorAll('[data-rest]').forEach(b => b.onclick = () => { qSel = null; if (S.queue.length >= Q_MAX) return; S.queue.push({ id:Date.now(), kind:'rest', n:'休息', days:1 }); queueComment(); renderAll(); });
  B.querySelectorAll('.intabs [data-s]').forEach(b => b.onclick = () => { sub[sheetT] = b.dataset.s; renderSheet(); const t = B.querySelector('.intabs'); if (t && B.scrollTop > t.offsetTop) B.scrollTop = t.offsetTop; });
  B.querySelectorAll('[data-npc]').forEach(b => b.onclick = () => openNpcPop(b.dataset.npc));
  B.querySelectorAll('[data-np]').forEach(b => b.onclick = e => { e.stopPropagation(); npcPop(b, b.dataset.np); });
  B.querySelectorAll('[data-hx]').forEach(b => b.onclick = () => { hexSel = b.dataset.hx; renderSheet(); });
  B.querySelectorAll('[data-b]').forEach(b => b.onclick = () => buy(b.dataset.b));
  B.querySelectorAll('[data-crc]').forEach(b => b.onclick = () => careCard(b.dataset.crc)); B.querySelectorAll('[data-prc]').forEach(b => b.onclick = () => procCard(b.dataset.prc));   // v22.33：照顧、加工的一行小卡，點了跳第二張
  if (typeof bizBind === 'function') { bizBind(B); agentDraw(); }
  if (typeof tabs8Bind === 'function') tabs8Bind(B);
  if (typeof ofBind === 'function') ofBind(B);   // v19.10
  const pc = $('pcv'); if (pc) drawPortrait(pc);
  B.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const k = b.dataset.up, l = S.office[k] || 0, c = officeCost(k, l); if (S.gold < c || l >= officeMax()) return; S.gold -= c; finAdd('office', -c); S.office[k] = l + 1; toast(`${OFFICE[k].n}升到 Lv${l + 1}`); renderAll(); });
  const cr = $('cutR'); if (cr) cr.dataset.t = sheetT; if (cr) cr.oninput = () => { const v = +cr.value; S.cutNext = v === S.cut ? null : v; const t = $('cutT'); if (t) t.innerHTML = `事務所留 ${cutOf('board')}%・勇者薪酬 ${100 - cutOf('board')}%${S.cutNext != null ? `<small class="mu">（下個月起留 ${cutOf('board', v)}%）</small>` : ''}`;   /* §G2-薪 v22.84（開發者 12/20「全都做」）：抽成跟勇者薪酬寫在一起 */ const d = $('cutD'); if (d) d.textContent = cutTxt(v); };   // v21.28：寫的是實際抽的 %（你接的案子），下面一行列出四種   // v17.96：下個月才生效，信任也那時候才變
  if ($('bCloud')) $('bCloud').onclick = () => cloudRestore(cloud.remote.js);
  if ($('bArch')) $('bArch').onclick = () => { if (!archArm) { archArm = true; renderSheet(); return; } archRestore(); };
  const ta = $('saveTxt');
  if ($('bExp')) $('bExp').onclick = () => { save(); ta.style.display = ''; $('saveBtns').style.display = ''; $('bImp').style.display = 'none'; $('bCopy').style.display = '';
    try { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('saveMsg').textContent = '這串文字就是你的存檔，按「複製」或自己全選複製'; } catch (e) { $('saveMsg').textContent = '匯出失敗'; } ta.select(); };
  if ($('bImpShow')) $('bImpShow').onclick = () => { ta.style.display = ''; ta.value = ''; $('saveBtns').style.display = ''; $('bCopy').style.display = 'none'; $('bImp').style.display = ''; $('saveMsg').textContent = '把存檔文字貼進上面，再按「確定匯入」。目前的進度會被覆蓋'; ta.focus(); };
  if ($('bCopy')) $('bCopy').onclick = () => { ta.select(); try { navigator.clipboard.writeText(ta.value).then(() => toast('已複製'), () => toast('請手動全選複製')); } catch (e) { toast('請手動全選複製'); } };
  if ($('bImp')) $('bImp').onclick = () => { const raw = ta.value.trim(); if (!raw) return;
    try { let o; try { o = JSON.parse(decodeURIComponent(escape(atob(raw)))); } catch (e) { o = JSON.parse(raw); }
      if (!o || !o.hero || o.v !== 3) throw new Error('bad');   // v18：舊版本的存檔不能匯入
      noSave = true; localStorage.setItem(SAVE_KEY, JSON.stringify(migrate(o))); toast('匯入成功，重新載入中'); setTimeout(() => location.reload(), 600);
    } catch (e) { $('saveMsg').textContent = '這串文字不是有效的存檔，請確認有完整複製'; } };
  B.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { S.speed = +b.dataset.spd; renderTop(); renderSheet(); });
  B.querySelectorAll('[data-stop]').forEach(b => b.onclick = () => { S.paused = !S.paused;   /* 不能跟據點分頁共用 data-pz，後綁的會蓋掉前面的（第三階段細跑 12/22） */ renderTop(); renderSheet(); });
  B.querySelectorAll('[data-mcq]').forEach(b => b.onclick = () => { S.mcQuiet = S.mcQuiet ? 0 : 1; renderSheet(); });
  B.querySelectorAll('[data-mcag]').forEach(b => b.onclick = () => monthCardAgain());
  B.querySelectorAll('[data-fz]').forEach(b => b.onclick = () => { prefSet('fz', +b.dataset.fz); renderSheet(); });
  B.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { prefSet('sl', +b.dataset.sl); renderSheet(); renderTop(); });
  B.querySelectorAll('[data-tut]').forEach(b => b.onclick = () => { if (typeof tutToggle === 'function') tutToggle(); renderSheet(); });   // v20.66 新手教學
  B.querySelectorAll('[data-care]').forEach(b => b.onclick = () => { prefSet('care', pref.care !== 0 ? 0 : 1); renderSheet(); });   // §I2-11
  B.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { prefSet('fx', pref.fx ? 0 : 1); renderSheet(); });
  B.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { prefSet('snd', pref.snd !== 0 ? 0 : 1); if (typeof sfxLoop === 'function' && pref.snd === 0) sfxLoop('rain', false); renderSheet(); });   // §K總-10 v22.91 音效開關、大小聲
  B.querySelectorAll('[data-mus]').forEach(b => b.onclick = () => { prefSet('mus', pref.mus !== 0 ? 0 : 1); if (typeof bgmTick === 'function') bgmTick(); renderSheet(); });   // §K總-10-8 背景音樂開關
  B.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { prefSet('sv', +b.dataset.sv); if (typeof sfxVol === 'function') sfxVol(); renderSheet(); if (typeof SFX === 'function') setTimeout(() => SFX('coin'), 30); });
  B.querySelectorAll('[data-push]').forEach(b => b.onclick = async () => { pushMsg = ''; if (pref.push) await pushDisable(); else pushMsg = await pushEnable(); renderSheet(); });   // v17.98
  B.querySelectorAll('[data-pd]').forEach(b => b.onclick = () => { prefSet('daily', b.dataset.pd); pushSync(false); renderSheet(); });
  if ($('bDev')) $('bDev').onclick = () => devOpen();
  if ($('bReload')) $('bReload').onclick = async () => { save(); try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {} location.reload(); };
  if ($('bSaveNow')) $('bSaveNow').onclick = () => { save(); cloudSave(JSON.stringify(S), true); toast('存好了'); };
  if ($('bResetNo')) $('bResetNo').onclick = () => { resetArm = false; renderSheet(); };
  B.querySelectorAll('[data-uwq]').forEach(b => b.onclick = () => { if (!quitUnderworld()) toast('現在不行，先回覆其他事'); renderAll(); });
  const rb = $('bReset'); if (rb) rb.onclick = () => { if (!resetArm) { resetArm = true; renderSheet(); return; } noSave = true; try {
    const bk = localStorage.getItem(BK_KEY); if (bk) localStorage.setItem('guyongzhe_backup_reset', bk);   // v17.106：備份也要清掉（不然重新整理後會從備份把舊的一局還原回來）；舊的留一份在別的名字下
    localStorage.removeItem(BK_KEY); localStorage.removeItem(SAVE_KEY); localStorage.removeItem('gy_album'); localStorage.setItem('guyongzhe_reset', '1'); } catch (e) {} location.reload(); };
}
let resetArm = false;
// v14.5：顯示偏好（存在這台裝置，跟遊戲進度分開，重新開始不會清掉）
const PREF_KEY = 'guyongzhe_pref';
let pushMsg = '';
const pref = (() => { try { return Object.assign({ fz:0, fx:1, sl:1, snd:1, sv:1, mus:1 }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { return { fz:0, fx:1, sl:1, snd:1, sv:1, mus:1 }; } })();
const MENU_MUL = [1, .25, 0];   // v17.23：看選單時 照常／放慢／暫停
const menuMul = () => sheetT || $('alerts').classList.contains('open') /* §K2 89-26：待辦開著時跟選單一樣，時間放慢 */ ? MENU_MUL[pref.sl ?? 1] : 1;
function prefSet(k, v){ pref[k] = v; try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) {} applyPref(); }
function applyPref(){ $('app').classList.toggle('fz1', pref.fz === 1); }
applyPref();
function describe(h){
  const a = [];
  a.push(h.sta < 25 ? '累得眼睛都快睜不開' : h.sta < 50 ? '有點疲倦' : '精神還不錯');
  a.push(h.mood < 25 ? '心情跌到谷底' : h.mood < 45 ? '悶悶不樂' : h.mood > 75 ? '心情很好' : '心情普通');
  a.push(h.stress > 80 ? '壓力大到快爆炸' : h.stress > 55 ? '壓力不小' : '還算放鬆');
  a.push(h.trust < 25 ? `不太相信你說的話` : h.trust > 70 ? '很信任你' : '對你還算信任');
  if (h.health < 60) a.push('身體狀況不太好');
  const ps = h.perks.map(p => `「${PERKS[p].n}」${PERKS[p].d}`).join('；');
  return `${h.name}${a.join('，')}。<br><span class="k" style="font-size:12px">個性：${TRAITS[h.trait].n}——${TRAITS[h.trait].d}；${TRAITS[h.trait2].n}——${TRAITS[h.trait2].d}${ps ? '<br>特質：' + ps : ''}</span>`;
}
function buy(k){ if (typeof pageBtn === 'function' && /^(hf|hg|hp|al|pm|jp|pg)_/.test(k) && pageBtn(k)) return; if (k === 'recallno') { RC_ARM = 0; renderAll(); return; } if (k === 'recall') { tmRecall(); renderAll(); return; }   // v18.52：叫回來
  if (/^(ck\d?_|kfix|gs_|fg_|mt_|po_|sm_|pr_)/.test(k)) { buy0(k); return; } const g0 = S.gold; buy0(k); if (S.gold !== g0) finAdd(k === 'homeup' || k === 'm' ? 'care' : 'shop', S.gold - g0); }   // v21.28（試跑回報 117）：幫他付的房租、零用錢另外記一類   // v18.47：寶箱、鐵匠、素材自己記帳（原本會再記一次「買裝備與照顧」）
function buy0(k){
  const h = H();
  if (typeof careBuy === 'function' && careBuy(k)) { renderAll(); return; }   // v22.10：照顧頁的事改成排演出（js/care.js）
  if (k === 'homeup') { if (typeof homeTreat === 'function') homeTreat(); renderAll(); return; }
  if (k === 'horse') { if (typeof buyHorse === 'function') buyHorse(); return; }   // v17.102
  if (typeof lootBuy === 'function' && lootBuy(k)) return;   // v18.6：開箱、修鑰匙、強化
  if (k === 'rehab') { if (!h.addict || S.gold < 600) return; S.gold -= 600; h.addict = 0; h.bedDays = (h.bedDays || 0) + 2; affAdd('priest', 5); adj('trust', 6); ev('good', '戒癮', `${h.name}住進神殿，由茵祭司陪著戒魔藥`); logLife('在神殿戒掉魔藥'); return; }
  if (k === 'w') { if (h.wpn >= 3) return; const p = quote(WPN.price[h.wpn + 1], 'agent').p; if (S.gold < p) return; S.gold -= p; S.smithDisc = 0; h.wpn++; adj('trust', 6); adj('mood', 10); say(`${WPN.n[h.wpn]}${WNAME[h.cls]}！謝謝老闆！`); logLife(`經紀人送了${WPN.n[h.wpn]}${WNAME[h.cls]}`); remember('gift'); affAdd('chen', 6); }
  if (k === 'a') { if (h.arm >= 3) return; const p = quote(ARM.price[h.arm + 1], 'agent').p; if (S.gold < p) return; S.gold -= p; S.smithDisc = 0; h.arm++; affAdd('chen', 4); adj('trust', 4); say(`穿上${ARM.n[h.arm]}，安心多了`); }
  if (['p', 'sp', 'mp'].includes(k) && typeof prAway === 'function' && prAway(h) && !prBad(h)) { prSendPop({ p:'h', sp:'s', mp:'m' }[k]); return; }   // 藥水剩量（開發者 12/15 選甲）：他人在外面，買的藥改成跑腿送過去，不再瞬間到手
  if (k === 'p') { const pp = shopPotP('h'); if (S.gold < pp || h.pots >= POT_MAX) return; S.gold -= pp; h.pots++; }
  if (k === 'sp') { const pp = shopPotP('s'); if (S.gold < pp || (h.staPots || 0) >= POT_MAX) return; S.gold -= pp; h.staPots = (h.staPots || 0) + 1; }   // v18.44
  if (k === 'mp') { const pp = shopPotP('m'); if (S.gold < pp || (h.mpPots || 0) >= POT_MAX) return; S.gold -= pp; h.mpPots = (h.mpPots || 0) + 1; }
  if (k === 'd') { const c = 80 + h.lv * 20; if (S.gold < c || h.docM === S.day) return; h.docM = S.day; /* v17.96：一個月看一次 */ S.gold -= c; h.health = clamp(h.health + 35, 0, 100); if (h.bedDays > 0) h.bedDays--; adj('trust', 3); sys('你帶' + pron(h) + '去看了醫生'); }
  if (k === 'c') { const c = 150 + h.lv * 40; if (S.gold < c) return; S.gold -= c; h.trainDays = 0; setAct('train');   /* v18.8 開發者：改成 1 個月、經驗砍半（原本 v17.110 的 2 個月） */ h.tx = 250; h.ty = 255; say(hx(h, 'C') < .3 ? '咦……特訓？非去不可嗎' : '特訓！來吧！'); }
  if (k === 'rehab') { const c = 1500 + h.lv * 80; if (S.gold < c || clinicLv() < 3) return; const what = hasP(h, 'scar') ? 'scar' : 'side'; if (!hasP(h, what)) return;
    S.gold -= c; h.perks = h.perks.filter(x => x !== what); h.bedDays = Math.max(h.bedDays, 3); setAct('bed'); adj('trust', 6); adj('mood', 8);
    ev('good', '復健', `${h.name}做完復健療程，${what === 'scar' ? '舊傷' : '後遺症'}治好了`); logLife(`做了復健療程，治好${what === 'scar' ? '舊傷' : '後遺症'}`); say('謝謝老闆……我還以為這輩子都好不了了'); }
  if (k === 'aid') { const aid = h.aid || 0, c = [300, 2000][aid]; if (aid >= 2 || S.gold < c) return; S.gold -= c; h.aid = aid + 1; adj('trust', 5); adj('mood', 6);
    ev('good', '輔具', `你幫${h.name}買了${['', '拐杖', '魔導義足'][h.aid]}`); say(h.bedDays > 0 ? '謝謝老闆，等我能下床就用用看' : h.aid === 1 ? '有了拐杖，走路輕鬆多了' : '這個義足好厲害，幾乎跟以前一樣了'); }
  if (k === 'fw' || k === 'fa') { const w = k === 'fw', key = w ? 'wf' : 'af', n = h[key] || 0; if ((w ? h.wpn : h.arm) < 3 || n >= FORGE_MAX) return; const c = forgeCost(n); if (S.gold < c) return;   // v17.97：鍛造強化
    S.gold -= c; const nm = w ? WPN.n[3] + WNAME[h.cls] : ARM.n[3];
    if (chance(FORGE_P[n])) { h[key] = n + 1; adj('mood', 6); affAdd('chen', 2); ev('good', '鍛造', `${nm}強化成功，變成 +${n + 1}`); say(n + 1 >= 7 ? '這把……會發光耶！' : '更順手了！'); }
    else if (n >= 3) { h[key] = n - 1; adj('mood', -4); ev('warn', '鍛造', `強化失敗，${nm}退回 +${n - 1}`); }
    else ev('warn', '鍛造', `強化失敗，${nm}還是 +${n}`); }
  if (k === 'mauto') { S.allowAuto = S.allowAuto ? 0 : 1; say(S.allowAuto ? pickS(['每個月都有？……那我就不客氣了，謝謝老闆', '固定給我零用錢？你人也太好了吧']) : pickS(['嗯，沒關係，我自己賺的夠用', '好，那以後我自己來'])); if (S.allowAuto) adj('trust', 2); renderAll(); return; }
  if (k === 'm') { if (S.gold < 100) return; S.gold -= 100; h.wallet += 100;   // v17.96：一個月只有第一次會加信任、心情
    if (h.allowM === S.day) say('……又給？那我先收著喔'); else { const low = h.wallet < 250; h.allowM = S.day; adj('trust', 4); adj('mood', 5); say(low ? pickS(['……你怎麼知道我快沒錢了。謝謝老闆', '欸？給我的？……剛好快見底了，謝啦']) : '欸？給我的？謝啦！'); if (low && typeof keep === 'function') keep('allow', 1); } }
  renderAll();
}

// ---------- 上方按鈕 ----------
$('bPause').onclick = () => { S.paused = !S.paused; renderTop(); };

$('bSpeed').onclick = () => { S.speed = S.speed === 1 ? 3 : S.speed === 3 ? 10 : 1; renderTop(); };
let toastT = null;
function toast(t){ const el = $('toast'); el.textContent = t; el.classList.toggle('up', !!document.querySelector('#mission.on, #pop.on, #sheet.on, #app .sheet.on'));   /* v22.53：小卡或面板開著時飄到上面，不疊在卡片上 */ el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('on'); toastT = setTimeout(() => { if (!el.classList.contains('on')) el.textContent = ''; }, 500); }, 1600); }   // v22.84（Duet 五局：「還沒開放」的字一直留著）：收起來後把字清掉

// §K0 v23.09（試跑 12/22：照鈴鐺那句點開待辦沒關，新功能卡、他的問題一直等；方絢「可以」）：待辦打開 10 秒沒碰就自己收起來
{ let AT = 0; const mark = () => { AT = performance.now(); }; $('bell').addEventListener('click', mark); $('alerts').addEventListener('pointerdown', mark); $('alerts').addEventListener('scroll', mark, true);
  setInterval(() => { try { const A = $('alerts'); if (A && A.classList.contains('open') && performance.now() - AT > 10000) { A.classList.remove('open'); $('bell').classList.remove('open'); } } catch (e) {} }, 1000); }
