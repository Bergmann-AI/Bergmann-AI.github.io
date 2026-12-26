P=../venv/bin/python
for s in smaragd rubin diamant; do $P stills.py was=juwel stein=$s out=juwel_$s.png w=256 h=320 spp=96 look=None vt=Standard ev=-.35 t=3 >/dev/null 2>&1; done
$P stills.py was=viper out=viper.png w=960 h=1094 spp=64 t=3 > viper.log 2>&1
$P stills.py was=coil out=coil.png w=960 h=1094 spp=80 t=3 > coil.log 2>&1
$P stills.py was=venna out=venna.png w=960 h=1094 spp=80 t=3 > venna.log 2>&1
$P stills.py was=tasche font=$PWD/tinos.ttf out=tasche.png w=1410 h=1600 spp=64 t=3 > tasche.log 2>&1
echo fertig
