# Tech110 TLS intermediate

`geotrust-g2-tls-cn-rsa4096-sha256-2022-ca1.pem` is the official intermediate certificate downloaded from:

`http://cacerts.digicert.cn/GeoTrustG2TLSCNRSA4096SHA2562022CA1.crt`

- Subject: `GeoTrust G2 TLS CN RSA4096 SHA256 2022 CA1`
- SHA-256: `05:DC:9E:DC:0F:DD:FA:97:5A:14:32:EF:80:6E:C7:80:07:8B:53:62:AD:45:AF:76:DB:15:C9:07:63:0D:B2:5D`
- Valid until: `2032-12-14 23:59:59 GMT`

The collector appends this certificate to Node's normal root certificate set for `www.tech110.net` only. Hostname verification and `rejectUnauthorized` remain enabled.
