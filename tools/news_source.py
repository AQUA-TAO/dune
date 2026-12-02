"""Fixed public finance feed; TLS verification stays enabled on every transport."""
import json
from pathlib import Path
import shutil
import ssl
import subprocess
import urllib.error
import urllib.request
URL='https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2516&k=&num=80&page=1'
def read_news():
    request=urllib.request.Request(URL,headers={'User-Agent':'Mozilla/5.0','Referer':'https://finance.sina.com.cn'})
    try:
        with urllib.request.urlopen(request,timeout=5) as response:
            body=response.read(2000000)
    except urllib.error.URLError as error:
        # The macOS framework Python may lack its CA bundle. System curl uses
        # the OS trust store; it performs normal certificate verification.
        if not isinstance(error.reason,ssl.SSLCertVerificationError) or not shutil.which('curl'):
            raise
        curl='/usr/bin/curl' if Path('/usr/bin/curl').is_file() else shutil.which('curl')
        result=subprocess.run([curl,'--compressed','--fail','--silent','--show-error','--max-time','12','--proto','=https','-H','Referer: https://finance.sina.com.cn',URL],capture_output=True,check=True,timeout=13)
        body=result.stdout
    data=json.loads(body)
    if not isinstance(data.get('result',{}).get('data'),list):
        raise ValueError('Unexpected finance feed')
    return data
