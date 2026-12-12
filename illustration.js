// Simplified interface illustrations, not equipment specifications or diagnostic images.
const drawings={
 mri:'<rect x="46" y="12" width="148" height="118" rx="45"/><circle cx="120" cy="72" r="44"/><circle cx="120" cy="72" r="33"/><path d="M98 78H142L170 143H70Z M85 110H155"/>',
 ct:'<rect x="36" y="24" width="158" height="108" rx="26"/><circle cx="115" cy="78" r="43"/><circle cx="115" cy="78" r="34"/><path d="M92 88H134L215 119H137Z M154 120V146H196V120 M50 43H68"/>',
 xray:'<rect x="70" y="10" width="100" height="138" rx="8"/><path d="M120 24V118M91 31Q120 43 149 31M86 117Q120 132 154 117"/>'+Array.from({length:6},(_,i)=>'<path transform="translate(0 '+i*10+')" d="M116 44Q88 36 85 56M124 44Q152 36 155 56"/>').join(''),
 dental:'<path d="M58 34Q30 112 120 139Q210 112 182 34L162 50Q180 95 120 110Q60 95 78 50Z"/>'+[81,107,133,159].map(x=>'<path transform="translate('+x+' 40)" d="M0 0C-24 -9 -4 45 -3 36L0 24L4 36Q8 42 11 12Q14 -5 0 0Z"/>').join(''),
 dexa:'<path d="M18 104H222V120H18Z M44 120V142H196V120M68 104V23H157V48H108V40H88V104M111 48L97 96H167L153 48" />',
 mammography:'<path d="M72 140H175M98 140V20H126V140M126 20H173V48H126M126 84H194V93H126M126 108H194V117H126M146 48L133 78M162 48L186 78"/>'
}
export function illustration(k){
 const trace=k==='echo'?'M68 76H97L106 60L119 98L131 48L144 76H172':k==='doppler'?'M66 85Q93 39 121 75T180 66M66 96Q93 50 121 86T180 77':k==='4d'?'M92 62L122 45L153 62V91L122 105L92 91Z M92 62L122 78L153 62 M122 78V105':'M120 38L79 92Q120 111 161 92Z M99 69Q120 81 141 69'
 const body=drawings[k]||'<rect x="38" y="18" width="164" height="101" rx="10"/><path d="M120 119V139M83 139H157"/><path d="'+trace+'"/>'
 return '<svg class="exam" viewBox="0 0 240 160" role="img" aria-label="رسم توضيحي مبسّط للفحص" fill="#e3f5f4" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
}
