// Present each approved sheet through a fixed viewport. The PNG pixels are unchanged.
function sheetViews(data, width, height, frames){
 return frames.map(([x,y,w,h])=>{
  const doc=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image width="${width}" height="${height}" href="data:image/png;base64,${data}"/></svg>`
  return URL.createObjectURL(new Blob([doc],{type:'image/svg+xml'}))
 })
}
const windSheetData='@wind-elements-v2@'
const windTypes=sheetViews(windSheetData,2172,724,[
 [0,104,732,488],[732,104,715,488],[1447,104,725,488]
])
const guardianForms=sheetViews('@guardian-forms-v2@',1536,1024,[
 [0,0,516,452],[516,0,510,452],[1026,0,510,452],
 [0,452,516,528],[516,452,510,528],[1026,452,510,528]
])
