set -e
bash rebuild.sh
rm -rf cms/site && mkdir -p cms/site && cp -r web/. cms/site/
cp web/details.txt cms/data/details.txt
rm -f cms/site/details.txt cms/site/fill_details.py cms/site/SAMPLE-DATA.txt cms/site/forms.js cms/site/images/README.txt
sed -i 's#<script src="forms.js"></script>##' cms/site/*.html
