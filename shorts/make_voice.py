import subprocess, json, urllib.request, os
# get key via doppler helper, never print
out=subprocess.check_output(['python3',os.path.expanduser('~/workspace/custom-connectors/custom.doppler/bin/doppler.py'),'get','ELEVENLABS_API_KEY','--project','muse','--config','dev'])
key=json.loads(out)['value']['computed'] if 'computed' in json.loads(out).get('value',{}) else json.loads(out)['value']
if isinstance(key,dict): key=list(key.values())[0]
lines=[
 ("v1","21m00Tcm4TlvDq8ikWAM","Cold D M? Lead with a fix, not a pitch."),
 ("v2","pNInz6obpgDQGcFmaJgB","Paste your prospect's domain. PitchPack builds a branded proposal page, with their logo and colors."),
 ("v3","21m00Tcm4TlvDq8ikWAM","Three evidence backed fixes. Your studio name on it. One shareable link."),
 ("v4","pNInz6obpgDQGcFmaJgB","Try the free sample at pitch dot pintu k r dot in."),
]
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for name,voice,text in lines:
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}",
        data=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.5,"similarity_boost":0.75}}).encode(),
        headers={"xi-api-key":key,"Content-Type":"application/json"})
    try:
        audio=urllib.request.urlopen(req,timeout=60).read()
        open(f"{name}.mp3","wb").write(audio); print(name,len(audio))
    except Exception as e:
        print(name,"FAIL",e)
