import {expect,it} from 'vitest'
import {qualityTrack} from '../metric-upstream/continuous/qualityFixture'
import {indexBandFrames,bandFrameRange} from '../metric-upstream/phrase/band-frame-range'
import {planActivitySet} from './activity-plan'
import {measuredLevel} from './smart-selection'

it('uses the same frame rows at boundaries and falls back for unsorted evidence',()=>{
 const template=qualityTrack('a').alignment!.bandFrames[0]
 const frames=Array.from({length:8},(_,i)=>({...template,start:i,end:i+1}))
 indexBandFrames(frames)
 expect(bandFrameRange(frames,1,3)).toEqual([1,3])
 expect(bandFrameRange(frames,1.75,3.25)).toEqual([1,4])
 expect(bandFrameRange(frames,9,10)).toEqual([8,8])
 const unsorted=[...frames].reverse()
 indexBandFrames(unsorted)
 expect(bandFrameRange(unsorted,1,3)).toEqual([0,8])
})

it('produces identical edges and coverage with indexed or full frequency scans',()=>{
 const tracks=['a','b','c','d'].map(id=>({...qualityTrack(id),styleLabels:['Hip-Hop']}))
 for(const track of tracks){
  const frame=track.alignment!.bandFrames[0]
  track.alignment!.bandFrames=Array.from({length:1600},(_,i)=>({...frame,start:i/20,end:(i+1)/20,low:-20-i%3}))
  for(const window of track.windows)window.variants=Object.fromEntries(tracks.map(source=>[source.id,{...window.variants.a}]))
 }
 const input={tracks,styles:['Hip-Hop'],energy:3,maxTracks:4}
 const before=planActivitySet(input)
 expect(before.edges.length).toBeGreaterThan(0)
 for(const track of tracks)indexBandFrames(track.alignment!.bandFrames)
 expect(planActivitySet(input)).toEqual(before)
})

it('reads the measured level without walking the entire indexed track',()=>{
 const track=qualityTrack('a'),template=track.alignment!.bandFrames[0]
 let visits=0
 const frames=Array.from({length:1600},(_,i)=>({...template,get start(){visits++;return i/20},end:(i+1)/20}))
 track.alignment!.bandFrames=frames
 indexBandFrames(frames)
 visits=0
 expect(measuredLevel(track,30,34)).toBeCloseTo(-15)
 expect(visits).toBeLessThan(120)
})
