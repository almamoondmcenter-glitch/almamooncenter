// Original stroke icons. Decorative SVGs accompany accessible labels.
const strokes={
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 phone:'M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z',
 headset:'M3 14v-3a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-5M3 12h4v6H5a2 2 0 0 1-2-2ZM21 12h-4v6h3',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
 menu:'M3 5h18M3 12h18M8 19h13',
 close:'M5 5l14 14M19 5 5 19',
 left:'M21 12H3m7 7-7-7 7-7',
 right:'M3 12h18m-7 7 7-7-7-7',
 down:'M6 9l6 6 6-6',
 booking:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 2v6M17 2v6M3 10h18M9 15l2 2 4-4',
 results:'M5 2h10l5 5v15H5ZM14 2v6h6M9 17v-3m3 3v-6m3 6v-4',
 'home-visit':'M2 11l10-9 10 9M5 9v12h14V9M9 14h6m-3-3v6',
 'request-report':'M6 4H4v18h16V4h-3M9 2h6v4H9ZM12 10v8m-3-3 3 3 3-3',
 track:'M15 11a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM13 16l6 6M7 11l2 2 3-4M15 3h6m-3 4h3',
 complaints:'M3 4h18v13H9l-6 5ZM7 9h10M7 13h6',
 survey:'M6 4H4v18h16V4h-3M9 2h6v4H9ZM8 13l3 3 5-6',
 radiology:'M5 19a10 10 0 1 1 14 0M9 15a5 5 0 1 1 6 0M9 14h6l4 7H5ZM8 18h8',
 laboratory:'M8 2h8m-6 0v8L4 20q-1 2 2 2h12q3 0 2-2l-6-10V2M8 14h8M10 18h.1',
 clinics:'M6 3H3v6a5 5 0 0 0 10 0V3h-3M8 14v2a5 5 0 0 0 10 0v-3M21 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 2v2m4-2v2',
 departments:'M4 3h6v7H3V4q0-1 1-1ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 17h7m-3.5-3.5v7',
 awareness:'M12 6c-3-3-7-3-10-3v15c4 0 7 0 10 3 3-3 6-3 10-3V3c-3 0-7 0-10 3ZM12 6v15',
 quality:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6',
 video:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8l6 4-6 4Z',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 8 0 0 1 16 0M9 16l3 4 3-4',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 shield:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 map:'M3 3l18 7-8 3-3 8Z',
 news:'M3 4h14v16H5a2 2 0 0 1-2-2ZM17 8h4v10q0 2-2 2h-2M7 8h6M7 12h6M7 16h3',
 careers:'M3 7h18v14H3ZM9 7V3h6v4M3 12q9 3 18 0M12 12v3'
}
const aliases={
 '':'pulse',about:'person','vision-mission':'globe','quality-policy':'quality',contact:'pin',privacy:'shield',terms:'quality',cookies:'shield',sitemap:'departments',services:'departments','e-services':'departments',admin:'shield',videos:'video',media:'news',archive:'news',conferences:'globe',en:'globe',pathology:'laboratory',ecg:'pulse',ctg:'pulse',eeg:'pulse',emg:'pulse',abr:'headset',endoscopy:'search',pft:'clinics'
}
export const glyph=(id,size=22)=>`<svg class="glyph" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${strokes[aliases[id]||id]||strokes.pulse}"/></svg>`
