set -e
python3 patch18.py && sed -i "s/^JS='''/JS=r'''/" v18.py
python3 patch19.py && sed -i "s/^JS='''/JS=r'''/" v19.py
python3 patch20.py
python3 v20.py
python3 patch21.py
python3 patch22.py
python3 patch23.py
python3 patch24.py
