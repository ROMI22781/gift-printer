./r2 0 1080 2400 22 n/a.raw > n/flames.txt
for k in 1 2; do ./r2 $k 1080 2400 36 n/k$k.raw; done
for k in 0 1 2 3 4 5 6 7 8 9 10; do ./r2 $((k+4)) 480 480 40 n/t$k.raw; done
echo done > n/ok
