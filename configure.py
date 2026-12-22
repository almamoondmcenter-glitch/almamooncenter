import os,re,json,pathlib
u=os.environ['SUPABASE_URL'];k=os.environ['SUPABASE_PUBLISHABLE_KEY']
if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',u) or not re.fullmatch('sb_publishable_[a-zA-Z0-9_-]+',k):raise ValueError('Public configuration only')
pathlib.Path('public/supabase-config.js').write_text('window.AM_SUPABASE=Object.freeze('+json.dumps({'url':u,'publishableKey':k})+');')
