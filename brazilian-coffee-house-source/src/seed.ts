import data from '../content/products.json'
import type { State } from './model'

export const seed: State = {
  revision:0, orders:[], activity:[],
  settings: {
    headline:'القهوة الصَّح.', tagline:'على ذوقك.',
    description:'من فنجان الصبح لقعدة المسا، اختَر من تشكيلات بيت البن البرازيلي القهوة اللي بتحبّها.',
    phone:'06 222 3330', email:'Info@bch-coffee.com',
    story:'بلّشت الحكاية سنة ١٩٥٥ مع المطحنة الدولية في الكويت. وفي سنة ١٩٩٥، افتتحت المطحنة أول فرع إلها خارج الكويت، في الأردن. ومن هون انطلق بيت البن البرازيلي.'
  },
  branches: [
    ['عمّان','سيتي مول','الصويفية','الجاردنز','مرج الحمام','أفينيو مول'],
    ['إربد','إربد سيتي سنتر','إربد شارع الملك حسين','إربد شارع البتراء','إربد مجمع الباصات','إربد مول'],
    ['الفحيص','الفحيص'],['المفرق','المفرق']
  ].flatMap(([city,...names],i)=>names.map((name,j)=>({id:'b'+i+j,city,name,active:true}))),
  products:data.map(p=>({...p,active:true,stock:null}))
}
