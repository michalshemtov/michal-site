import sys
src,adapter,dst=sys.argv[1:4]
s=open(src,encoding='utf-8').read()
ad=open(adapter,encoding='utf-8').read()
# adapter: active only when <meta name="app-api"> has a value (server added later)
ad=ad.replace("const API=(document.querySelector('meta[name=app-api]')?.content||'api').replace(/\\/$/,'');",
 "const API=(document.querySelector('meta[name=app-api]')?.content||'').replace(/\\/$/,'');\nif(!API){window.claude={use:async()=>null};return;}")
assert "if(!API)" in ad
ad=ad.replace("credentials:'same-origin'","credentials:'include'")
block='<meta name="app-api" content="">\n<script>\n'+ad+'\n</script>\n'
s=s.replace('</head>',block+'</head>',1)
s=s.replace("כדי לקבל הסבר מלא בעברית, התחברו לחשבון Claude (אפשר חינמי) ופתחו שוב את הקישור. בינתיים מוצג התיאור הרשמי של היצרן, באנגלית.",
            "ההסבר המלא בעברית עוד לא מחובר. בינתיים מוצג התיאור הרשמי של היצרן, באנגלית.")
s=s.replace("הקוד לא נמצא בטבלאות של היצרן. כדי לקבל הסבר בעברית, התחברו לחשבון Claude (אפשר חינמי) ופתחו שוב את הקישור.",
            "הקוד לא נמצא בטבלאות של היצרן. בדקו שהקוד הוקלד נכון, או צרפו תמונה של הצג.")
import re
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s,count=1)
fm='---\nlayout: null\nsitemap: false\nrender_with_liquid: false\n---\n'
open(dst,'w',encoding='utf-8').write(fm+s)
