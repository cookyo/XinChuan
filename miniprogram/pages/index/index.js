const bank = require('../../questions')
const all = bank.map(q => q.id)
const groups = [
  ['古代传播与早期报刊', 'news', [1,2,4,9,17]],
  ['晚清与民初报业', 'feather', [3,10,13,14,18]],
  ['民国新闻事业与人物', 'school', [6,7,8,11,20]],
  ['革命新闻与新中国新闻事业', 'flag', [5,12,15,16,19]]
]
const key = 'xinchuan-v1'
const pad = n => String(n).padStart(2,'0')
const day = () => new Date().toDateString()
const clock = s => pad(Math.floor(s/60))+':'+pad(s%60)
const rate = (a,b) => b ? Math.round(a*100/b) : 0
function result(run,id) {
  const choice = run.answers[id]
  return !choice ? 'blank' : choice===bank[id-1].answer ? 'right' : 'wrong'
}
function summary(run) {
  const total=run.ids.length
  const right=run.ids.filter(id=>result(run,id)==='right').length
  const wrong=run.ids.filter(id=>result(run,id)==='wrong').length
  return {total,right,wrong,blank:total-right-wrong,percent:rate(right,total),time:clock(run.seconds)}
}
Page({
  data:{page:'home',top:0,bar:48,timer:'00:00'},
  onLoad(){
    const rect=wx.getMenuButtonBoundingClientRect()
    const top=wx.getWindowInfo().statusBarHeight
    this.setData({top,bar:rect.height+2*(rect.top-top)||48})
    this.db=wx.getStorageSync(key)||{history:[],stars:[],seen:{},wrong:[],today:{}}
    this.go('home')
  },
  onShow(){
    this.last=Date.now()
    this.interval=setInterval(()=>this.tick(),500)
  },
  onHide(){this.tick();clearInterval(this.interval);this.save()},
  onUnload(){clearInterval(this.interval)},
  save(){wx.setStorageSync(key,this.db)},
  tick(){
    const run=this.db.active
    if(run && ['quiz','card'].includes(this.data.page)){
      const elapsed=Math.floor((Date.now()-this.last)/1000)
      if(elapsed>0){
        this.last+=elapsed*1000
        run.seconds+=elapsed
        this.setData({timer:clock(run.seconds)})
      }
    }
  },
  go(page){
    this.tick()
    if(!['quiz','card'].includes(this.data.page))this.last=Date.now()
    this.setData({page})
    this.refresh()
    wx.pageScrollTo({scrollTop:0,duration:0})
  },
  refresh(){
    const d=this.db, p=this.data.page
    const today=d.today.date===day()?d.today:{count:0,right:0}
    const seen=Object.keys(d.seen).length
    const topics=groups.map(([name,icon,ids],i)=>{
      const count=ids.filter(id=>d.seen[id]).length
      return {name,icon,count,total:ids.length,percent:rate(count,ids.length),i:i+1}
    })
    const extras={
      topics,seen,percent:rate(seen,all.length),total:all.length,
      today:today.count,accuracy:today.count?rate(today.right,today.count)+'%':'—',
      active:!!d.active,done:d.active?Object.keys(d.active.answers).length:0,
      size:d.active?d.active.ids.length:0,
      shortcuts:[['edit','自定义','setup'],['error','错题本','wrong'],['star','我的收藏','stars'],['time','练习记录','history']].map(([icon,name,action])=>({icon,name,action})),
      tabs:[{icon:'book',name:'练习',action:'home'},{icon:'chart',name:'学情',action:'history'},{icon:'user',name:'我的',action:'mine'}],
      stars:d.stars.length,errors:d.wrong.length,rounds:d.history.length,
      history:d.history.map(r=>({...summary(r),date:r.date,name:r.name})),
      title:({home:'新传考研',setup:'自定义刷题',quiz:'专项练习',card:'答题卡',report:'练习报告',review:'答案解析',wrong:'错题本',stars:'我的收藏',history:'学习记录',mine:'我的'})[p]
    }
    if(p==='setup'){
      const s=this.settings
      extras.scopes=[{name:'全部专题',i:0},...topics]
      extras.settings={...s}
      extras.amounts=s.scope?[5]:[5,10,15,20]
    }
    if(['wrong','stars'].includes(p)) extras.list=d[p].map(id=>bank[id-1])
    if(['quiz','card','report','review'].includes(p)){
      const run=['report','review'].includes(p)?this.report:d.active
      const ids=p==='review'?this.reviewIds:run.ids
      const pos=p==='review'?this.reviewPos:run.pos
      const q=bank[ids[pos]-1],choice=run.answers[q.id]
      const reveal=p==='review'
      Object.assign(extras,{
        stats:summary(run),name:run.name,date:run.date||'',timer:clock(run.seconds),
        q,pos,length:ids.length,number:pos+1,progress:rate(pos+1,ids.length),
        saved:d.stars.includes(q.id),choice:choice||'未答',
        choices:q.options.map((label,i)=>{
          const letter='ABCD'[i]
          const state=reveal&&letter===q.answer?'right':choice===letter?(reveal?'wrong':'chosen'):''
          return {letter,label,state}
        }),
        cells:run.ids.map((id,i)=>({n:i+1,state:reveal||p==='report'?result(run,id):run.answers[id]?'chosen':'blank'}))
      })
    }
    this.setData(extras)
  },
  async start(ids,name){
    if(this.db.active){
      const ok=await wx.showModal({title:'开始新练习？',content:'当前未交卷的练习会被替换。',confirmText:'开始'})
      if(!ok.confirm)return
    }
    this.db.active={ids:ids.slice(),name,seconds:0,pos:0,answers:{}}
    this.save()
    this.go('quiz')
  },
  async submit(){
    const d=this.db,r=d.active
    const left=summary(r).blank
    const ok=await wx.showModal({title:'确认交卷？',content:left?'还有 '+left+' 题未答，未答题不计入答对数。':'已完成全部题目，交卷后可查看解析。',confirmText:'交卷'})
    if(!ok.confirm||d.active!==r)return
    this.tick()
    const now=new Date()
    r.date=now.getFullYear()+'.'+pad(now.getMonth()+1)+'.'+pad(now.getDate())+' '+pad(now.getHours())+':'+pad(now.getMinutes())
    if(d.today.date!==day())d.today={date:day(),count:0,right:0}
    for(const id of r.ids){
      if(!r.answers[id])continue
      d.seen[id]=true
      d.today.count++
      d.wrong=d.wrong.filter(n=>n!==id)
      if(result(r,id)==='wrong')d.wrong.unshift(id)
      else d.today.right++
    }
    d.history.unshift(r)
    d.history.length=Math.min(100,d.history.length)
    this.report=r
    delete d.active
    this.save()
    this.go('report')
  },
  move(delta){
    const review=this.data.page==='review'
    const next=this.data.pos+delta
    if(next<0||next>=this.data.length)return
    if(review)this.reviewPos=next
    else {this.db.active.pos=next;this.save()}
    this.go(this.data.page)
  },
  touchStart(e){this.touch=e.touches[0]},
  touchEnd(e){
    const end=e.changedTouches[0],start=this.touch
    if(!start)return
    const dx=end.clientX-start.clientX
    if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*2)this.move(dx<0?1:-1)
  },
  act(e){
    const {a,v}=e.currentTarget.dataset
    const i=Number(v),p=this.data.page,d=this.db,r=d.active
    switch(a){
      case 'back':return this.go(({quiz:'home',card:'quiz',review:'report',report:this.origin,setup:'home',wrong:this.from,stars:this.from})[p]||'home')
      case 'home':case 'history':case 'mine':case 'card':return this.go(a)
      case 'wrong':case 'stars':this.from=p;return this.go(a)
      case 'resume':return this.go('quiz')
      case 'setup':
        this.settings={scope:i||0,amount:i?5:10,random:false}
        return this.go('setup')
      case 'scope':this.settings.scope=i;this.settings.amount=i?5:10;break
      case 'amount':this.settings.amount=i;break
      case 'order':this.settings.random=!!i;break
      case 'start':{
        const s=this.settings,group=groups[s.scope-1]
        const ids=(group?group[2]:all).slice()
        if(s.random){
          for(let n=ids.length-1;n>0;n--){
            const j=Math.floor(Math.random()*(n+1))
            ;[ids[n],ids[j]]=[ids[j],ids[n]]
          }
        }else ids.sort((x,y)=>Number(!!d.seen[x])-Number(!!d.seen[y]))
        return this.start(ids.slice(0,s.amount),group?group[0]:'中国新闻史')
      }
      case 'quick':return this.start([...all.filter(id=>!d.seen[id]),...all.filter(id=>d.seen[id])].slice(0,10),'中国新闻史')
      case 'retry':return this.start(d[p],this.data.title)
      case 'single':return this.start([i],this.data.title)
      case 'choose':r.answers[this.data.q.id]=v;this.save();break
      case 'save':{
        const id=this.data.q.id
        d.stars=d.stars.includes(id)?d.stars.filter(n=>n!==id):[id,...d.stars]
        this.save();break
      }
      case 'prev':return this.move(-1)
      case 'next':return this.move(1)
      case 'jump':r.pos=i;this.save();return this.go('quiz')
      case 'submit':this.origin='home';return this.submit()
      case 'record':this.origin='history';this.report=d.history[i];return this.go('report')
      case 'review':case 'mistakes':
        this.reviewIds=this.report.ids.filter(id=>a==='review'||result(this.report,id)==='wrong')
        if(!this.reviewIds.length)return wx.showToast({title:'本组没有错题',icon:'none'})
        this.reviewPos=i||0
        return this.go('review')
    }
    this.refresh()
  }
})
