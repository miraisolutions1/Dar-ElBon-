export type Product = {
  id:string; name:string; category:string; image:string; source:string;
  weight:number|null; roast:string|null; price:number|null; stock:number|null; active:boolean;
};
export type Branch = {id:string; name:string; city:string; active:boolean};
export type Settings = {headline:string; tagline:string; description:string; phone:string; email:string; story:string};
export type Order = {
  id:string; createdAt:string; branch:string; note:string; status:string;
  items:{id:string;name:string;quantity:number;price:number|null}[];
};
export type State = {
  revision:number; products:Product[]; branches:Branch[]; settings:Settings; orders:Order[];
  activity:{at:string;message:string}[];
};
export type Action =
  | {type:'product'; product:Product}
  | {type:'branch'; branch:Branch}
  | {type:'deleteProduct'|'deleteBranch'; id:string}
  | {type:'settings'; settings:Settings}
  | {type:'order'; branchId:string; note:string; items:{id:string;quantity:number}[]}
  | {type:'status'; id:string; status:string};
export const statuses = ['جديد','قيد التحضير','جاهز','مكتمل','ملغى'];
export const categories = ['تركية','عربية','فلتر','إسبريسو'];
