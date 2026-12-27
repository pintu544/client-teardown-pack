import subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# scene: image, audio, caption lines, duration = audio+0.6
scenes=[
 ("home.png","v1.mp3",["Cold DM?","Lead with a fix,","not a pitch."],3.8),
 ("home.png","v2.mp3",["Paste prospect domain","Branded proposal page","Their logo + colors"],6.8),
 ("proposal.png","v3.mp3",["3 evidence-backed fixes","Your studio name","One shareable link"],6.4),
 ("proposal.png","v4.mp3",["Free sample","pitch.pintukr.in"],4.6),
]
for i,(img,aud,caps,dur) in enumerate(scenes):
    draws=[]
    for j,c in enumerate(caps):
        y=1500+j*95
        draws.append(f"drawtext=fontfile={F}:text='{c}':fontsize=64:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y={y}:box=1:boxcolor=black@0.55:boxborderw=18")
    vf=f"scale=1080:1920,zoompan=z='min(zoom+0.0008,1.08)':d={int(dur*30)}:s=1080x1920:fps=30,"+",".join(draws)
    cmd=["ffmpeg","-y","-loop","1","-i",img,"-i",aud,"-vf",vf,"-t",str(dur),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac","-shortest",f"scene{i}.mp4"]
    r=subprocess.run(cmd,capture_output=True,text=True)
    print(i,r.returncode, r.stderr[-300:] if r.returncode else "ok")
open("list.txt","w").write("".join(f"file 'scene{i}.mp4'\n" for i in range(4)))
r=subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","list.txt","-c","copy","pitchpack-short.mp4"],capture_output=True,text=True)
print("concat",r.returncode)
