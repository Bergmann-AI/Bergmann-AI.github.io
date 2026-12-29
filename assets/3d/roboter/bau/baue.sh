# baue.sh : setzt bau.py zusammen, baut nach aus4 und legt das Modell ins Projekt; AO=16 Entwurf, ohne = endgültig
cd /tmp/claude-0/s/756791718440/scratchpad/m3; mkdir -p ../aus4; cat teil1.py teil2.py teil3.py teil4.py > bau.py
timeout 118 ../bl/bin/python bau.py ../aus4 > bau.log 2>&1 || tail -12 bau.log; tail -${1:-1} bau.log; cp ../aus4/roboter.* /home/user/Bergmann-AI.github.io/assets/3d/roboter/
