import {SPRITES as S} from './assets.js';

export const PROFILE = {
  name: 'Nyaeko',
  role: 'Game Dev · Backend · Frontend',
  live: '',
  repo: 'https://github.com/Nyaeko47/grimoire'
};

export const STACK=[
  {tag:'GAME DEV',name:'Game & Gameplay Systems',note:'Loops, state, feel and player feedback.',items:[
    ['Gameplay & State','Core mechanics, turn/tick flow and predictable state transitions.'],
    ['Interactive Loops','Input handling, timers and responsive scene pacing.'],
    ['Prototyping','Fast playable mechanics tested for clear player affordance.']]},
  {tag:'BACKEND',name:'Backend & Architecture',note:'The load-bearing structure behind the scenes.',items:[
    ['APIs & Services','Endpoints, validation and clean data contracts.'],
    ['Data & Storage','Schemas, queries and migrations that hold up under real use.'],
    ['Reliability','Error handling, auth boundaries and predictable server behavior.']]},
  {tag:'INTERFACE',name:'Frontend & UX',note:'UX over whatever—clarity, pacing and flow first.',items:[
    ['React & Vite','Component architecture and crisp client state.'],
    ['UX & Layout','Readable hierarchy, clear affordances and zero visual clutter.'],
    ['Motion & A11y','Purposeful transitions, keyboard support and reduced-motion care.']]},
  {tag:'QA',name:'Quality Assurance & Testing',note:'Catching regressions, edge cases and layout breaks before they ship.',items:[
    ['Regression & Edge Cases','Reproducing awkward inputs, rapid state toggles and boundary conditions cleanly.'],
    ['Layout & Viewport Audits','Checking aspect ratios, overflow, hit targets and motion clearance across screens.'],
    ['Build & Release Checks','Verifying production bundles, asset paths and live deploys without silent breakage.']]}
];
export const VIAL_COLORS=['#9b5cff','#d4af37','#e0709a','#5cc8c0'];

const b=(id,variant,title,role,blurb,tags,live='',repo='')=>({id,kind:'build',variant,title,role,blurb,tags,live,repo});
const f=(id,title,src,blurb,tags)=>({id,kind:'folio',title,role:'Character design',blurb,tags,src});
export const WORKS=[
  b('w1',0,'Grimoire','Frontend & UX','A four-act scrollytelling portfolio built around clear hierarchy, motion and custom character poses.',['React + Vite','UX & Motion'],'','https://github.com/Nyaeko47/grimoire'),
  f('f1','Model default',S.model,'Base standing reference used to check proportions and outfit consistency.',['Reference','Full body']),
  b('w2',1,'State & Tick Engine','Backend / Game Dev','Deterministic game state transitions, timers and data contracts built to stay predictable under load.',['Backend','Game Dev','State']),
  f('f2','Folio anchor',S.n3,'Anchor pose used for specimen cards and the bench header.',['Pose','Folio']),
  b('w3',2,'Combat & HUD Prototype','Game Dev / Frontend','Playable gameplay loop and diegetic UI focused on responsive feel and clear player affordance.',['Game Dev','Frontend','UX']),
  f('f3','Craft study',S.n5,'Focused pose used for the technical specimens view.',['Pose','Craft'])
];

export const CONTACT={
  email:'nyaeko4710@gmail.com',
  github:'https://github.com/Nyaeko47',
  social:'https://www.instagram.com/jtine_47/',
  status:'WORKING · OPEN TO WHAT FITS',
  year:'2026'
};
export const INTENTS=[
  {id:'commission',name:'Commission',line:'Share what you want built or designed and your timeline. I will reply with scope and availability.'},
  {id:'collab',name:'Collaboration',line:'Tell me what you are building and where things stand. Clear goals make strong collaborations.'},
  {id:'dispatch',name:'General dispatch',line:'A question, note or idea. Keep it short and specific.'}
];
