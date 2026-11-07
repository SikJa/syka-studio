import {describe,expect,it} from 'vitest';
import {MASCOT_LABELS,mascotState,type MascotActivity} from './syka-mascot';
import {MASCOT_STATES} from './mascot/types';

const activities=Object.keys(MASCOT_LABELS) as MascotActivity[];

describe('what the chat sees and the face it wears',()=>{
  it('gives every activity a label and a face that exists',()=>{
    for(const activity of activities){
      expect(MASCOT_LABELS[activity].length).toBeGreaterThan(3);
      expect(MASCOT_STATES).toContain(mascotState(activity));
    }
  });
  it('keeps the older names pointing at the right faces',()=>{
    expect(mascotState('editing')).toBe('track');
    expect(mascotState('ready')).toBe('happy');
    expect(mascotState('question')).toBe('waiting');
    expect(mascotState('notification')).toBe('notify');
    expect(mascotState('blocked')).toBe('angry');
    expect(mascotState('frustrated')).toBe('furious');
  });
  it('uses every face at least once, so none is left without a signal',()=>{
    const used=new Set(activities.map(mascotState));
    // The logo face has no real signal yet: the agent has no tool that puts a logo in the scene.
    const withoutActivity=MASCOT_STATES.filter(state=>!used.has(state));
    expect(withoutActivity).toEqual(['logo']);
  });
});
