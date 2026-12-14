const assert = require('node:assert/strict')
const bank = require('../miniprogram/questions')
let page,storage,confirm=true
global.Page = config => { page = {...config,setData(patch){Object.assign(this.data,patch)}} }
global.wx = {
  getMenuButtonBoundingClientRect:()=>({height:32,top:30}),
  getWindowInfo:()=>({statusBarHeight:20}),
  getStorageSync:()=>structuredClone(storage),
  setStorageSync:(_,d)=>{storage=structuredClone(d)},
  pageScrollTo(){},showModal:async()=>({confirm})
}
require('../miniprogram/pages/index/index')
const tap=(a,v)=>page.act({currentTarget:{dataset:{a,v}}})
async function test(){
  assert.equal(bank.length,20)
  assert.equal(bank.map(q=>q.answer).join(''),'BCBCBBBBBCB BDAAC CABD'.replace(/ /g,''))
  page.onLoad()
  await tap('quick')
  await tap('choose','A')
  await tap('save')
  page.onLoad()
  await tap('resume')
  assert.equal(page.data.choice,'A')
  assert.equal(page.data.saved,true)
  await tap('card')
  confirm=false
  await tap('submit')
  assert.equal(page.data.page,'card')
  confirm=true
  await tap('submit')
  assert.equal(page.data.stats.blank,9)
  assert.equal(page.data.stats.wrong,1)
  await tap('mistakes')
  assert.equal(page.data.q.id,1)
  await tap('home')
  await tap('wrong')
  await tap('retry')
  await tap('choose','B')
  await tap('card')
  await tap('submit')
  assert.deepEqual(storage.wrong,[])
  const ids=[]
  for(let i=1;i<=4;i++){
    await tap('setup',i)
    await tap('order',1)
    await tap('start')
    ids.push(...storage.active.ids)
    assert.equal(page.data.length,5)
  }
  assert.equal(new Set(ids).size,20)
  await tap('setup')
  await tap('amount',20)
  await tap('start')
  for(let i=0;i<20;i++){
    const q=page.data.q
    assert.equal(q.options.length,4)
    assert.ok(q.note)
    await tap('choose',q.answer)
    await tap('next')
  }
  await tap('card')
  await tap('submit')
  assert.equal(page.data.stats.right,20)
  assert.equal(page.data.seen,20)
  console.log('20 questions, 4 topics, resume, partial submission, review and retry passed')
}
test().catch(err=>{console.error(err);process.exitCode=1})
