import sys,csv,json,numpy as np
from scipy.signal import butter,filtfilt,find_peaks
rows=list(csv.reader(open(sys.argv[1])))[1:]
ir=np.array([float(r[2]) for r in rows]); t=np.array([float(r[0]) for r in rows])
fs=(len(t)-1)/((t[-1]-t[0])/1000); print('fs',fs, 'dur', (t[-1]-t[0])/1000, 'dc', ir.mean())
b,a=butter(2,[0.5/(fs/2),5/(fs/2)],'band'); f=filtfilt(b,a,ir)
seg=f[int(10*fs):int(22*fs)]; seg=-seg  # 12s
seg=seg[::2]; seg=(seg-seg.min())/(seg.max()-seg.min())
pk,_=find_peaks(f,distance=int(0.4*fs),prominence=0.5*np.std(f))
ibi=np.diff(pk)/fs; ibi=ibi[(ibi>0.6*np.median(ibi))&(ibi<1.4*np.median(ibi))]
print('hr',60/np.mean(ibi), 'min',60/ibi.max(),'max',60/ibi.min(),'ac',np.ptp(f[int(10*fs):int(22*fs)]))
json.dump([round(x,3) for x in seg.tolist()],open(sys.argv[2],'w'))
print(len(seg))
