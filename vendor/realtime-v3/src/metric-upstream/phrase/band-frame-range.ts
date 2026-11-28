import type {PhraseAlignment} from './types'

type BandFrames=PhraseAlignment['bandFrames']
const indexed=new WeakSet<BandFrames>()

export function indexBandFrames(frames:BandFrames|undefined){
 if(!Array.isArray(frames)||indexed.has(frames))return
 let lastStart=-Infinity,lastEnd=-Infinity
 for(const frame of frames){
  if(!frame||!Number.isFinite(frame.start)||!Number.isFinite(frame.end)||frame.end<=frame.start||frame.start<lastStart||frame.end<lastEnd)return
  lastStart=frame.start;lastEnd=frame.end
 }
 for(const frame of frames)Object.freeze(frame)
 Object.freeze(frames)
 indexed.add(frames)
}

export function bandFrameRange(frames:BandFrames,start:number,end:number):[number,number]{
 if(!indexed.has(frames)||!Number.isFinite(start)||!Number.isFinite(end)||end<start)return [0,frames.length]
 let first=0,last=frames.length
 while(first<last){
  const middle=(first+last)>>>1
  if(frames[middle].end<=start)first=middle+1
  else last=middle
 }
 const from=first
 last=frames.length
 while(first<last){
  const middle=(first+last)>>>1
  if(frames[middle].start<end)first=middle+1
  else last=middle
 }
 return [from,first]
}
